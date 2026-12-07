import { readFile } from 'node:fs/promises';
import { createServer } from 'node:http';

const host = '127.0.0.1';
const port = 5171;
const publicDirectory = new URL('../public/', import.meta.url);
const javascript = 'text/javascript; charset=utf-8';
const files = new Map([
  ['index.html', 'text/html; charset=utf-8'],
  ['css/style.css', 'text/css; charset=utf-8'],
  ['js/app.js', javascript],
  ['js/canvas.js', javascript],
  ['js/core.js', javascript],
  ['js/history.js', javascript],
  ['js/worker.js', javascript],
]);

createServer(async (request, response) => {
  response.setHeader('Cache-Control', 'no-store');

  if (request.method !== 'GET' && request.method !== 'HEAD') {
    response.writeHead(405, { Allow: 'GET, HEAD' }).end();
    return;
  }

  const path = request.url.split('?', 1)[0];
  const filename = path === '/' ? 'index.html' : path.slice(1);
  const contentType = files.get(filename);

  if (!contentType) {
    response.writeHead(404).end();
    return;
  }

  try {
    const body = await readFile(new URL(filename, publicDirectory));
    response.writeHead(200, { 'Content-Type': contentType, 'Content-Length': body.length });
    response.end(request.method === 'HEAD' ? undefined : body);
  } catch (error) {
    response.writeHead(error.code === 'ENOENT' ? 404 : 500).end();
  }
}).listen(port, host, () => {
  console.log(`http://${host}:${port}/`);
});
