import { createReadStream } from 'node:fs';
import { stat } from 'node:fs/promises';
import { createServer } from 'node:http';
import { extname, resolve, sep } from 'node:path';

const root = resolve('out');
const port = Number(process.env.PORT ?? 3000);
const mime = {
  '.html': 'text/html; charset=utf-8',
  '.css': 'text/css; charset=utf-8',
  '.js': 'application/javascript; charset=utf-8',
  '.json': 'application/json; charset=utf-8',
  '.txt': 'text/plain; charset=utf-8',
  '.svg': 'image/svg+xml',
  '.ico': 'image/x-icon',
  '.png': 'image/png',
  '.webp': 'image/webp',
  '.woff2': 'font/woff2',
};

async function findFile(pathname) {
  const asset = resolve(root, '.' + pathname);
  if (asset !== root && !asset.startsWith(root + sep)) return null;
  const candidates = asset === root ? [resolve(root, 'index.html')] : [asset];
  if (asset !== root && !extname(asset)) candidates.push(asset + '.html', resolve(asset, 'index.html'));
  for (const candidate of candidates) {
    const info = await stat(candidate).catch(() => null);
    if (info?.isFile()) return candidate;
  }
  return null;
}

await stat(resolve(root, 'index.html')).catch(() => {
  throw new Error('Run npm run build to generate out/ before starting the preview.');
});

createServer(async (req, res) => {
  if (req.method !== 'GET' && req.method !== 'HEAD') {
    res.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }
  let pathname;
  try {
    pathname = decodeURIComponent(new URL(req.url, 'http://localhost').pathname);
  } catch {
    res.writeHead(400).end();
    return;
  }
  const file = await findFile(pathname);
  const responsePath = file ?? resolve(root, '404.html');
  res.writeHead(file ? 200 : 404, {
    'Content-Type': mime[extname(responsePath)] ?? 'application/octet-stream',
    'Referrer-Policy': 'strict-origin-when-cross-origin',
  });
  if (req.method === 'HEAD') {
    res.end();
    return;
  }
  const stream = createReadStream(responsePath);
  stream.on('error', () => res.end());
  stream.pipe(res);
}).listen(port, '127.0.0.1', () => console.log('Sport-App export at http://127.0.0.1:' + port));
