import { createServer } from 'node:http';
import { pathToFileURL } from 'node:url';
import { createPayments } from './payments.mjs';
import { createFakeProvider } from './provider.mjs';

export function createPaymentsApi({ provider = createFakeProvider() } = {}) {
  const payments = createPayments({ provider });
  return createServer(async (req, res) => {
    const send = (status, data) => {
      res.writeHead(status, { 'content-type': 'application/json; charset=utf-8', 'cache-control': 'no-store', 'x-content-type-options': 'nosniff' });
      res.end(JSON.stringify(data));
    };
    try {
      if (req.method === 'GET' && req.url === '/health') return send(200, { status: 'ok', mode: 'demo' });
      if (req.method === 'POST' && req.url === '/v1/payments') return send(201, payments.authorize(await readBody(req)));
      const match = /^\/v1\/payments\/(pay_\d+)\/(capture|refund)$/.exec(req.url);
      if (req.method === 'POST' && match) {
        const options = match[2] === 'refund' && req.headers['content-type'] ? await readBody(req) : undefined;
        return send(200, await payments[match[2]](match[1], options));
      }
      send(404, { error: 'not found' });
    } catch (error) {
      send(error.message === 'provider timeout' ? 504 : 400, { error: error.message });
    }
  });
}

async function readBody(req) {
  if (!/^application\/json\s*(;\s*charset=utf-8\s*)?$/i.test(req.headers['content-type'] ?? '')) throw new Error('json required');
  let text = '';
  for await (const chunk of req) {
    text += chunk;
    if (text.length > 16384) throw new Error('body too large');
  }
  return JSON.parse(text);
}

if (process.argv[1] && import.meta.url === pathToFileURL(process.argv[1]).href) {
  createPaymentsApi().listen(4300, '127.0.0.1', () => console.log('Demo payments http://127.0.0.1:4300'));
}
