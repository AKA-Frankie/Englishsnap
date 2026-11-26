import http from 'node:http';
import worker from './englisnap-deepseek-worker.js';

const port = Number(process.env.PORT) || 10000;
http.createServer(async (req, res) => {
  if (req.method === 'GET' && req.url === '/health') {
    res.writeHead(200, {'Content-Type':'text/plain'}).end('ok');
    return;
  }
  const chunks = [];
  let length = 0;
  for await (const chunk of req) {
    length += chunk.length;
    if (length > 8 * 1024 * 1024) {
      res.writeHead(413, {'Content-Type':'text/plain'}).end('0|unavailable|image-too-large');
      return;
    }
    chunks.push(chunk);
  }
  try {
    const request = new Request(`https://local.invalid${req.url}`, {
      method: req.method,
      headers: { Authorization: req.headers.authorization || '', 'Content-Type': req.headers['content-type'] || '' },
      body: req.method === 'POST' ? Buffer.concat(chunks) : undefined,
    });
    const answer = await worker.fetch(request);
    res.writeHead(answer.status, Object.fromEntries(answer.headers)).end(await answer.text());
  } catch {
    res.writeHead(502, {'Content-Type':'text/plain'}).end('0|unavailable|server-error');
  }
}).listen(port, '0.0.0.0', () => console.log(`Englisnap listening on ${port}`));
