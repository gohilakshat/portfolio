import { defineConfig, loadEnv } from 'vite';
import react from '@vitejs/plugin-react';

/** Serves api/*.js (Vercel-style handlers) during `npm run dev`, so the form works locally. */
function devApi(env) {
  return {
    name: 'dev-api',
    configureServer(server) {
      Object.assign(process.env, env); // server-side secrets, only visible to the dev server process
      server.middlewares.use('/api/contact', async (req, res) => {
        const chunks = [];
        let size = 0;
        for await (const c of req) {
          size += c.length;
          if (size > 64 * 1024) break; // the handler itself enforces the real 10 KB limit
          chunks.push(c);
        }
        const raw = Buffer.concat(chunks).toString('utf8');
        req.body = raw;
        if (size > 64 * 1024) req.headers['content-length'] = String(size);
        res.status = (code) => { res.statusCode = code; return res; };
        res.json = (obj) => { res.setHeader('Content-Type', 'application/json'); res.end(JSON.stringify(obj)); };
        try {
          const mod = await server.ssrLoadModule('/api/contact.js');
          await mod.default(req, res);
        } catch (e) {
          console.error(e);
          res.status(500).json({ ok: false, error: 'Server error.' });
        }
      });
    },
  };
}

export default defineConfig(({ mode }) => ({
  plugins: [react(), devApi(loadEnv(mode, process.cwd(), ''))],
  build: {
    chunkSizeWarningLimit: 1200,
  },
}));
