import type { IAuthenticateGeneric, ICredentialTestRequest, ICredentialType, INodeProperties } from 'n8n-workflow';

export class SuprsonicApi implements ICredentialType {
	name = 'suprsonicApi';

	displayName = 'Suprsonic API';

	icon = 'file:suprsonic.svg' as const;

	documentationUrl = 'https://suprsonic.ai/apis';

	properties: INodeProperties[] = [
		{
			displayName: 'API Key',
			name: 'apiKey',
			type: 'string',
			typeOptions: { password: true },
			default: '',
			required: true,
			description: 'Your Suprsonic API key (starts with omk_). Create one at suprsonic.ai/get-api-key.',
		},
	];

	authenticate: IAuthenticateGeneric = {
		type: 'generic',
		properties: {
			headers: {
				Authorization: '=Bearer {{$credentials.apiKey}}',
			},
		},
	};

	// The account read: free, and answers 401 for a key that is not accepted.
	test: ICredentialTestRequest = {
		request: {
			baseURL: 'https://suprsonic.ai',
			url: '/v1/account',
			method: 'GET',
		},
	};
}
