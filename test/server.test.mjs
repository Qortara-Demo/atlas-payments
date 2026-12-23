import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPaymentsApi } from '../src/server.mjs';

test('payments work over HTTP', async t => {
  const server = createPaymentsApi();
  await new Promise(resolve => server.listen(0, '127.0.0.1', resolve));
  t.after(() => server.close());
  const url = `http://127.0.0.1:${server.address().port}`;
  const post = (path, body) => fetch(url + path, { method: 'POST', headers: { 'content-type': 'application/json' }, body: JSON.stringify(body ?? {}) });

  assert.equal((await (await fetch(url + '/health')).json()).status, 'ok');
  const created = await post('/v1/payments', { orderId: 'order-1001', amountCents: 2200 });
  assert.equal(created.status, 201);
  const { id } = await created.json();
  assert.equal((await (await post(`/v1/payments/${id}/capture`)).json()).state, 'captured');
  assert.equal((await post('/v1/payments/pay_99/capture')).status, 400);
  assert.equal((await fetch(url + '/missing')).status, 404);
});
