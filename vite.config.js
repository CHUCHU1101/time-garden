import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';
import { createAiAnalyzeMiddleware } from './server/aiAnalyzeMiddleware.js';

export default defineConfig(({ mode }) => {
  const env = {
    ...process.env,
    ...loadEnv(mode, process.cwd(), ''),
  };

  return {
    plugins: [
      react(),
      {
        name: 'ai-time-garden-analyze-api',
        configureServer(server) {
          server.middlewares.use('/api/analyze', createAiAnalyzeMiddleware({ env }));
        },
      },
    ],
  };
});
