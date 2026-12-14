import { fileURLToPath } from 'node:url';
import { defineConfig } from 'vite';
import { createMockApi } from './server/mockApi.js';

const databasePath = process.env.QUIZALEM_DEMO_DB ?? fileURLToPath(new URL('./.quizalem/db.json', import.meta.url));

function attachMockApi(server) {
  server.middlewares.use(createMockApi(databasePath));
}

export default defineConfig({
  server: { fs: { deny: ['.env', '.env.*', '*.{crt,pem}', '**/.git/**', '**/.quizalem/**'] } },
  plugins: [{
    name: 'quizalem-demo-api',
    configureServer: attachMockApi,
    configurePreviewServer: attachMockApi,
  }],
});
