import { defineConfig } from 'orval';

export default defineConfig({
	dataGrid: {
		input: {
			target: 'http://localhost:3001/openapi.yml',
		},
		output: {
			mode: 'tags-split',
			target: 'src/api/generated/endpoints.ts',
			schemas: 'src/api/generated/model',
			client: 'react-query',
			httpClient: 'axios',
			clean: true,
			prettier: true,
			override: {
				mutator: {
					path: 'src/api/client.ts',
					name: 'axiosClient',
				},
				query: {
					useQuery: true,
					signal: true,
				},
			},
		},
		hooks: {
			afterAllFilesWrite: 'eslint --fix --no-error-on-unmatched-pattern',
		},
	},
});
