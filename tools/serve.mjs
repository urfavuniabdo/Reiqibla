import express from 'express';
import http from 'node:http';
import https from 'node:https';
import path from 'node:path';
import { fileURLToPath } from 'node:url';

const root = path.resolve(path.dirname(fileURLToPath(import.meta.url)), '..', 'dist');
const port = Number(process.env.IQIBLA_WEB_PORT || 8102);
const host = process.env.IQIBLA_WEB_HOST || '127.0.0.1';
const api = new URL(process.env.IQIBLA_API_TARGET || `http://127.0.0.1:${process.env.IQIBLA_API_PORT || '8103'}`);
const app = express();

app.use(['/api', '/uploads'], (req, res) => {
  const transport = api.protocol === 'https:' ? https : http;
  const upstream = transport.request({
    hostname: api.hostname,
    port: api.port || undefined,
    method: req.method,
    path: api.pathname.replace(/\/$/, '') + req.originalUrl,
    headers: { ...req.headers, host: api.host },
  }, (response) => {
    res.writeHead(response.statusCode || 502, response.headers);
    response.pipe(res);
  });
  upstream.on('error', () => {
    if (!res.headersSent) res.status(502).json({ message: 'The API is unavailable.' });
    else res.end();
  });
  req.pipe(upstream);
});

app.use(express.static(root));
app.get('*', (_req, res) => res.sendFile(path.join(root, 'index.html')));
app.listen(port, host, () => console.log(`Storefront listening at http://${host}:${port}`));
