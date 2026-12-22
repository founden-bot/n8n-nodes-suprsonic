import type {
	IDataObject,
	IExecuteSingleFunctions,
	IHttpRequestOptions,
	IN8nHttpFullResponse,
	INodeExecutionData,
	INodeProperties,
	JsonObject,
} from 'n8n-workflow';
import { NodeApiError, NodeOperationError, sleep } from 'n8n-workflow';

import { USER_AGENT } from './user-agent';

type FileBody = Parameters<IExecuteSingleFunctions['helpers']['prepareBinaryData']>[0];

const DOWNLOAD_URL = 'https://suprsonic.ai/v1/video/download';
const MIME_TYPES: IDataObject = { mp4: 'video/mp4', mp3: 'audio/mpeg', m4a: 'audio/mp4', webm: 'video/webm' };

/** What a download step shows besides the API's own parameters: whether the file goes on the item, and how long to wait. */
export function downloadFields(operation: string): INodeProperties[] {
	const displayOptions = { show: { resource: ['media'], operation: [operation] } };
	return [
		{
			displayName: 'Include File',
			name: 'includeFile',
			type: 'boolean',
			default: true,
			description: 'Whether to put the file on the item for the next step, beside its download link',
			displayOptions,
		},
		{
			displayName: 'Download Options',
			name: 'downloadOptions',
			type: 'collection',
			placeholder: 'Add option',
			default: {},
			displayOptions,
			options: [
				{
					displayName: 'If Not Ready in Time',
					name: 'whenNotReady',
					type: 'options',
					options: [
						{ name: 'Return the Job ID', value: 'return' },
						{ name: 'Stop With an Error', value: 'fail' },
					],
					default: 'fail',
					description: 'What to do with a download that outlasts Max Wait. Get Download picks it up again by its job ID.',
				},
				{
					displayName: 'Max File Size (MB)',
					name: 'maxFileSize',
					type: 'number',
					typeOptions: { minValue: 1 },
					default: 200,
					description: 'Larger files are returned as a download link only',
				},
				{
					displayName: 'Max Wait (Seconds)',
					name: 'maxWait',
					type: 'number',
					typeOptions: { minValue: 1 },
					default: 240,
					description: 'How long to wait for the file. A workflow on n8n Cloud also has its own time limit.',
				},
				{
					displayName: 'Put Output File in Field',
					name: 'binaryField',
					type: 'string',
					default: 'data',
					hint: 'The name of the output field that holds the file',
				},
			],
		},
	];
}

/**
 * Follows a download to its end. The API answers with the file when it is ready within one request, and otherwise with
 * `status: processing` and a job_id to ask again with; asking is free, and only the answer with the file is charged.
 */
export async function finishDownload(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
	const options = this.getNodeParameter('downloadOptions', {}) as IDataObject;
	const started = Date.now();
	const maxWaitMs = Number(options.maxWait ?? 240) * 1000;

	let download = items[0].json;
	while (download.status === 'processing') {
		const left = maxWaitMs - (Date.now() - started);
		const pause = Math.max(1, Number(download.retry_after_seconds ?? 5)) * 1000;
		if (left <= pause) {
			if (options.whenNotReady === 'return') return [{ json: download }];
			throw new NodeOperationError(this.getNode(), 'The video is still downloading', {
				description: `Nothing was charged. Collect it with the Get Download operation and job ID ${String(download.job_id)}, or raise Max Wait.`,
			});
		}
		await sleep(pause);
		download = await askAgain.call(this, String(download.job_id));
	}

	const item: INodeExecutionData = { json: download };
	const url = download.download_url as string | undefined;
	if (!url || !(this.getNodeParameter('includeFile', true) as boolean)) return [item];

	const maxFileSize = Number(options.maxFileSize ?? 200);
	if (Number(download.filesize_mb ?? 0) > maxFileSize) {
		item.json = { ...download, file_note: `Over ${maxFileSize} MB, so only the download link is returned. Raise Max File Size to include the file.` };
		return [item];
	}
	const file = (await this.helpers.httpRequest({
		method: 'GET',
		url,
		encoding: 'stream',
		returnFullResponse: true,
	})) as IN8nHttpFullResponse;
	const field = (options.binaryField as string) || 'data';
	item.binary = {
		[field]: await this.helpers.prepareBinaryData(
			file.body as FileBody,
			String(download.filename ?? `video.${String(download.format ?? 'mp4')}`),
			MIME_TYPES[String(download.format)] as string | undefined,
		),
	};
	return [item];
}

async function askAgain(this: IExecuteSingleFunctions, jobId: string): Promise<IDataObject> {
	const request: IHttpRequestOptions = {
		method: 'POST',
		url: DOWNLOAD_URL,
		body: { job_id: jobId },
		headers: { Accept: 'application/json', 'User-Agent': USER_AGENT },
		json: true,
	};
	let answer: IDataObject;
	try {
		answer = (await this.helpers.httpRequestWithAuthentication.call(this, 'suprsonicApi', request)) as IDataObject;
	} catch (error) {
		throw new NodeApiError(this.getNode(), error as JsonObject);
	}
	return answer.data as IDataObject;
}

/** The speech the API answers in base64, as an audio file on the item. */
export async function speechFile(
	this: IExecuteSingleFunctions,
	items: INodeExecutionData[],
): Promise<INodeExecutionData[]> {
	return await Promise.all(
		items.map(async (item) => {
			const { audio_base64: audio, ...json } = item.json;
			if (typeof audio !== 'string') return item;
			const mp3 = json.format === 'mp3';
			const file = await this.helpers.prepareBinaryData(
				Buffer.from(audio, 'base64'),
				mp3 ? 'speech.mp3' : 'speech.pcm',
				mp3 ? 'audio/mpeg' : 'audio/L16',
			);
			return { json, binary: { data: file } };
		}),
	);
}
