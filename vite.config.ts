import react from '@vitejs/plugin-react'
import { defineConfig, type Plugin } from 'vite'
/* While developing, the job function runs here, so `npm run dev` works without the Netlify tools. */
const jobs: Plugin = { name: 'jobs', configureServer(server) { server.middlewares.use('/api/jobs', async (req, res) => {
  try {
    const run = (await server.ssrLoadModule('/netlify/functions/jobs.ts')).default as (r: Request) => Promise<Response>
    const out = await run(new Request(`http://localhost/api/jobs${(req.url ?? '').replace(/^\//, '')}`))
    res.statusCode = out.status; res.setHeader('Content-Type', 'application/json'); res.end(await out.text())
  } catch { res.statusCode = 502; res.end('{"jobs":[],"missed":["Himalayas"]}') }
}) } }
export default defineConfig({ plugins: [react(), jobs] })
