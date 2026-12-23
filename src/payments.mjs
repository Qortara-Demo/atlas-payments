export function createPayments({ provider }) {
  const payments = new Map();
  const find = id => {
    const payment = payments.get(id);
    if (!payment) throw new Error('unknown payment');
    return payment;
  };
  // The key makes the provider answer a repeat with the first charge instead of a new one.
  const chargeOnce = async payment => {
    const request = { paymentId: payment.id, amountCents: payment.amountCents, key: `capture:${payment.id}` };
    try {
      return await provider.charge(request);
    } catch (error) {
      if (error.message !== 'provider timeout') throw error;
      return provider.charge(request);
    }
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
      payment.chargeId = await chargeOnce(payment);
      payment.state = 'captured';
      return { ...payment };
    },
    refund(id) {
      const payment = find(id);
      if (payment.state !== 'captured') throw new Error('payment is not captured');
      payment.refundedCents = payment.amountCents;
      payment.state = 'refunded';
      return { ...payment };
    },
  };
}
