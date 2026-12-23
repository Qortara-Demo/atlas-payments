import { test } from 'node:test';
import assert from 'node:assert/strict';
import { createPayments } from '../src/payments.mjs';
import { createFakeProvider } from '../src/provider.mjs';

const setup = () => {
  const provider = createFakeProvider();
  return { provider, payments: createPayments({ provider }) };
};

test('a payment is authorized, captured once and refunded once', async () => {
  const { provider, payments } = setup();
  const { id } = payments.authorize({ orderId: 'order-1001', amountCents: 3600 });
  assert.equal((await payments.capture(id)).state, 'captured');
  await assert.rejects(payments.capture(id), /not authorized/);
  assert.equal(payments.refund(id).refundedCents, 3600);
  assert.throws(() => payments.refund(id), /not captured/);
  assert.equal(provider.charges.length, 1);
});

test('bad orders and amounts are refused', () => {
  const { payments } = setup();
  assert.throws(() => payments.authorize({ orderId: '1001', amountCents: 100 }), /order/);
  for (const amountCents of [0, -5, 12.5, '100', 1_000_001]) {
    assert.throws(() => payments.authorize({ orderId: 'order-1001', amountCents }), /amount/);
  }
});

test('a capture sent again after a timeout charges once', { todo: 'known problem, see issue #3' }, async () => {
  const { provider, payments } = setup();
  const { id } = payments.authorize({ orderId: 'order-1002', amountCents: 1250 });
  provider.loseAnswers(1);
  await assert.rejects(payments.capture(id), /timeout/);
  await payments.capture(id);
  assert.equal(provider.charges.length, 1);
});

test('a payment can be refunded in parts', async () => {
  const { payments } = setup();
  const { id } = payments.authorize({ orderId: 'order-1003', amountCents: 3000 });
  await payments.capture(id);
  assert.equal(payments.refund(id, { amountCents: 1000 }).state, 'partly-refunded');
  assert.equal(payments.refund(id).refundedCents, 3000);
});

test('refunds never add up to more than was captured', async () => {
  const { payments } = setup();
  const { id } = payments.authorize({ orderId: 'order-1004', amountCents: 3000 });
  await payments.capture(id);
  payments.refund(id, { amountCents: 2000 });
  assert.throws(() => payments.refund(id, { amountCents: 2000 }), /invalid refund amount/);
  assert.equal(payments.get(id).refundedCents, 2000);
});
