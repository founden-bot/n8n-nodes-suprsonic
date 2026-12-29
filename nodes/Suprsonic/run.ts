import type {
	IDataObject,
	IExecuteFunctions,
	IHttpRequestMethods,
	IN8nHttpFullResponse,
	INodeExecutionData,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeOperationError, sleep } from 'n8n-workflow';

import { USER_AGENT } from './user-agent';

/** One of the node's fields and the API parameter it fills. A `list` is typed as text and sent as a JSON array. */
export interface Field {
	name: string;
	send: string;
	list?: boolean;
}

/** One operation: the API call it makes, the fields its body is made of, and what it does with the answer. */
export interface Operation {
	method: IHttpRequestMethods;
	path: string;
	fields: Field[];
	/** The collection that holds the operation's options, and which of them go into the body. */
	collection?: string;
	options: Field[];
	/** An answer still being made is asked for with this parameter alone; without one, the same request is sent again. */
	askAgainWith?: string;
	then?: 'file' | 'speech' | 'videos';
}

type FileBody = Parameters<IExecuteFunctions['helpers']['prepareBinaryData']>[0];

const API = 'https://suprsonic.ai';
const MAX_WAIT_SECONDS = 240;
const MAX_FILE_MB = 200;
const ITEMS_AT_ONCE = 5;
const MIME_TYPES: IDataObject = { mp4: 'video/mp4', mp3: 'audio/mpeg', m4a: 'audio/mp4', webm: 'video/webm' };

/** Runs `work` for every input item, a few at a time. A failure stops the items that have not started. */
export async function eachItem(count: number, work: (itemIndex: number) => Promise<void>): Promise<void> {
	let next = 0;
	const worker = async () => {
		while (next < count) {
			const itemIndex = next++;
			await work(itemIndex).catch((error: Error) => {
				next = count;
				return Promise.reject(error);
			});
		}
	};
	await Promise.all(Array.from({ length: Math.min(ITEMS_AT_ONCE, count) }, worker));
}

/** Runs one operation for one input item: the call, the wait for an answer still being made, and the file it brings. */
export async function runOperation(
	this: IExecuteFunctions,
	operation: Operation,
	itemIndex: number,
): Promise<INodeExecutionData[]> {
	const options = operation.collection
		? (this.getNodeParameter(operation.collection, itemIndex, {}) as IDataObject)
		: {};
	const body = {
		...sent(operation.fields, (name) => this.getNodeParameter(name, itemIndex)),
		...sent(operation.options, (name) => options[name]),
	};
	const answer = await finalAnswer.call(this, operation, body, options, itemIndex);
	const pairedItem = { item: itemIndex };

	if (operation.then === 'videos' && Array.isArray(answer.videos)) {
		const { uploader, platform } = answer;
		return (answer.videos as IDataObject[]).map((video) => ({ json: { ...video, uploader, platform }, pairedItem }));
	}
	if (operation.then === 'speech' && typeof answer.audio_base64 === 'string') {
		const { audio_base64: audio, ...json } = answer;
		return [{ json, binary: { data: await speechFile.call(this, audio as string, json.format === 'mp3') }, pairedItem }];
	}
	if (operation.then === 'file' && answer.download_url && this.getNodeParameter('includeFile', itemIndex, true)) {
		const maxFileSize = Number(options.maxFileSize ?? MAX_FILE_MB);
		if (Number(answer.filesize_mb ?? 0) > maxFileSize) {
			const note = `Over ${maxFileSize} MB, so only the download link is returned. Raise Max File Size to include the file.`;
			return [{ json: { ...answer, file_note: note }, pairedItem }];
		}
		const binaryField = (options.binaryField as string) || 'data';
		return [{ json: answer, binary: { [binaryField]: await downloadedFile.call(this, answer, itemIndex) }, pairedItem }];
	}
	return [{ json: answer, pairedItem }];
}

/** The body parameters a set of fields fills. A field left blank is left out, so the API's own default holds. */
function sent(fields: Field[], valueOf: (name: string) => unknown): IDataObject {
	const body: IDataObject = {};
	for (const { name, send, list } of fields) {
		let value = valueOf(name) as IDataObject[string];
		if (list && typeof value === 'string') {
			value = value.split(',').map((part) => part.trim()).filter((part) => part);
		}
		if (value === undefined || value === null || value === '' || (Array.isArray(value) && !value.length)) continue;
		body[send] = value;
	}
	return body;
}

/**
 * The finished answer. The API answers `status: processing` while it is still at work on a long video, and asking again
 * is free: only the answer with the result is charged. A key over its calls a minute is asked again the same way.
 */
async function finalAnswer(
	this: IExecuteFunctions,
	operation: Operation,
	body: IDataObject,
	options: IDataObject,
	itemIndex: number,
): Promise<IDataObject> {
	const waitUntil = Date.now() + Number(options.maxWait ?? MAX_WAIT_SECONDS) * 1000;
	let request = body;
	for (;;) {
		const { answer, retryAfter } = await ask.call(this, operation, request, itemIndex, waitUntil);
		if (answer && (answer.status !== 'processing' || body.background === true)) return answer;

		const pause = Math.max(1, Number(answer?.retry_after_seconds ?? retryAfter ?? 5)) * 1000;
		const jobId = operation.askAgainWith && answer?.[operation.askAgainWith];
		if (answer && Date.now() + pause >= waitUntil) {
			if (options.whenNotReady === 'return') return answer;
			throw new NodeOperationError(this.getNode(), 'The video is still being worked on', {
				description: jobId
					? `Nothing was charged. Collect it with the Get Download operation and job ID ${String(jobId)}, or raise Max Wait.`
					: 'Nothing was charged. Run the step again to pick it up where it is, or raise Max Wait.',
				itemIndex,
			});
		}
		await sleep(pause);
		if (this.getExecutionCancelSignal()?.aborted) {
			throw new NodeOperationError(this.getNode(), 'The workflow was stopped', { itemIndex });
		}
		if (jobId) request = { [operation.askAgainWith as string]: jobId };
		else if (answer?.source_job_id) request = { ...request, source_job_id: answer.source_job_id };
	}
}

/** One call. Answers with its data, or with the seconds to wait when the key is over its calls a minute. */
async function ask(
	this: IExecuteFunctions,
	operation: Operation,
	body: IDataObject,
	itemIndex: number,
	waitUntil: number,
): Promise<{ answer?: IDataObject; retryAfter?: number }> {
	try {
		const answer = (await this.helpers.httpRequestWithAuthentication.call(this, 'suprsonicApi', {
			method: operation.method,
			url: `${API}${operation.path}`,
			body,
			headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
			json: true,
			abortSignal: this.getExecutionCancelSignal(),
		})) as IDataObject;
		return { answer: answer.data as IDataObject };
	} catch (error) {
		const refusal = refusalOf(error);
		const retryAfter = Number(refusal?.retry_after_seconds ?? 0);
		if (refusal?.status === 429 && retryAfter && Date.now() + retryAfter * 1000 < waitUntil) return { retryAfter };
		if (!refusal?.title) throw new NodeApiError(this.getNode(), error as JsonObject, { itemIndex });
		throw new NodeApiError(this.getNode(), refusal as JsonObject, {
			message: String(refusal.title),
			description: explained(refusal),
			httpCode: String(refusal.status),
			itemIndex,
		});
	}
}

/** What the API said when it refused a call, wherever n8n's request helper put it. */
function refusalOf(error: unknown): IDataObject | undefined {
	const { context, response } = error as { context?: { data?: IDataObject }; response?: { data?: IDataObject } };
	return (context?.data ?? response?.data)?.error as IDataObject | undefined;
}

/** Why a call was refused and what to do about it, with the link that pays for more credits where that is the step. */
function explained(refusal: IDataObject): string {
	const why = String(refusal.message ?? refusal.detail ?? '');
	const link = refusal.payment_url as string | undefined;
	return link && !why.includes(link) ? `${why} ${link}`.trim() : why;
}

/** The file behind a finished download, streamed so a large one does not sit in memory. */
async function downloadedFile(this: IExecuteFunctions, download: IDataObject, itemIndex: number) {
	let file: IN8nHttpFullResponse;
	try {
		file = (await this.helpers.httpRequest({
			method: 'GET',
			url: download.download_url as string,
			encoding: 'stream',
			returnFullResponse: true,
			abortSignal: this.getExecutionCancelSignal(),
		})) as IN8nHttpFullResponse;
	} catch (error) {
		throw new NodeApiError(this.getNode(), error as JsonObject, {
			message: 'The video is ready, but its file could not be fetched',
			description: 'Run the step again within the hour to fetch it at no extra charge.',
			itemIndex,
		});
	}
	return await this.helpers.prepareBinaryData(
		file.body as FileBody,
		String(download.filename ?? `video.${String(download.format ?? 'mp4')}`),
		MIME_TYPES[String(download.format)] as string | undefined,
	);
}

/** The speech the API answers in base64, as an audio file. */
async function speechFile(this: IExecuteFunctions, audio: string, mp3: boolean) {
	return await this.helpers.prepareBinaryData(
		Buffer.from(audio, 'base64'),
		mp3 ? 'speech.mp3' : 'speech.pcm',
		mp3 ? 'audio/mpeg' : 'audio/L16',
	);
}
