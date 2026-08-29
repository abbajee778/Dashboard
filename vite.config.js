import react from '@vitejs/plugin-react'
import tailwindcss from '@tailwindcss/vite'
import { defineConfig, loadEnv } from 'vite'

export default defineConfig(({ mode }) => {
  const env = loadEnv(mode, process.cwd(), '')
  process.env = { ...process.env, ...env }

  return {
    plugins: [
      react(), 
      tailwindcss(),
      {
        name: 'local-api-mock',
        configureServer(server) {
          server.middlewares.use('/api/track', async (req, res) => {
            // Mock Vercel response helpers for local dev
            res.status = (code) => { res.statusCode = code; return res; };
            res.json = (data) => { 
              res.setHeader('Content-Type', 'application/json'); 
              res.end(JSON.stringify(data)); 
            };

            const trackHandler = await import('./api/track.js').then(m => m.default);
            let body = '';
            req.on('data', chunk => { body += chunk.toString(); });
            req.on('end', async () => {
              if (body) {
                try { req.body = JSON.parse(body); } catch(e) {}
              }
              await trackHandler(req, res);
            });
          });
        }
      }
    ],
  }
})
