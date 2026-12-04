import { defineConfig } from 'orval';

const apiBaseUrl = (
    process.env.VITE_API_BASE_URL || 'http://localhost:8080'
).replace(/\/+$/, '');

export default defineConfig({
    saasApi: {
        input: `${apiBaseUrl}/v3/api-docs`,
        output: {
            mode: 'tags-split',
            target: './src/generated/endpoints',
            schemas: './src/generated/models',
            client: 'react-query',
            mock: false,
        },
    },
});