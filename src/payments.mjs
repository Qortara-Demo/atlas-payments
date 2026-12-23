export function createPayments({ provider }) {
  const payments = new Map();
  const find = id => {
    const payment = payments.get(id);
    if (!payment) throw new Error('unknown payment');
    return payment;
  };
  return {
    get: id => ({ ...find(id) }),
    authorize({ orderId, amountCents } = {}) {
      if (!/^order-\d{4,10}$/.test(orderId ?? '')) throw new Error('invalid order');
      if (!Number.isInteger(amountCents) || amountCents < 1 || amountCents > 1_000_000) throw new Error('invalid amount');
      const payment = { id: `pay_${payments.size + 1}`, orderId, amountCents, state: 'authorized', refundedCents: 0 };
      payments.set(payment.id, payment);
      return { ...payment };
    },
    async capture(id) {
      const payment = find(id);
      if (payment.state !== 'authorized') throw new Error('payment is not authorized');
      payment.chargeId = await provider.charge({ paymentId: id, amountCents: payment.amountCents });
      payment.state = 'captured';
      return { ...payment };
    },
    refund(id, { amountCents } = {}) {
      const payment = find(id);
      if (!['captured', 'partly-refunded'].includes(payment.state)) throw new Error('payment is not captured');
      const amount = amountCents ?? payment.amountCents - payment.refundedCents;
      if (!Number.isInteger(amount) || amount < 1 || amount > payment.amountCents) throw new Error('invalid refund amount');
      payment.refundedCents += amount;
      payment.state = payment.refundedCents === payment.amountCents ? 'refunded' : 'partly-refunded';
      return { ...payment };
    },
  };
}
