import type { INodeProperties } from 'n8n-workflow';

/** How long a step waits for an answer that is still being made. These steer the node and are never sent to the API. */
export const waitFields: INodeProperties[] = [
	{
		displayName: 'If Not Ready in Time',
		name: 'whenNotReady',
		type: 'options',
		options: [
			{ name: 'Return the Status', value: 'return' },
			{ name: 'Stop With an Error', value: 'fail' },
		],
		default: 'fail',
		description:
			'What to do when the answer outlasts Max Wait. Nothing is charged for it, and running the step again picks it up.',
	},
	{
		displayName: 'Max Wait (Seconds)',
		name: 'maxWait',
		type: 'number',
		typeOptions: { minValue: 1 },
		default: 240,
		description: 'How long to wait for the answer. A workflow on n8n Cloud also has its own time limit.',
	},
];

/** What a download step shows besides the API's own parameters: whether the file goes on the item, and how. */
export function downloadFields(operation: string, extraOptions: INodeProperties[] = []): INodeProperties[] {
	const displayOptions = { show: { resource: ['media'], operation: [operation] } };
	const baseOptions: INodeProperties[] = [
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
	];
	const options = [...baseOptions, ...extraOptions].sort((a, b) =>
		a.displayName.localeCompare(b.displayName),
	);
	return [
		{
			displayName: 'Include File',
			name: 'includeFile',
			type: 'boolean',
			required: true,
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
			options,
		},
	];
}
