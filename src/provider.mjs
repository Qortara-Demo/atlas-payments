// A pretend card provider. It never leaves this process and never sees a card number.
export function createFakeProvider() {
  const charges = [];
  let timeouts = 0;
  return {
    charges,
    // The next charges go through, but their answer never arrives.
    loseAnswers(count) {
      timeouts = count;
    },
    async charge({ paymentId, amountCents, key }) {
      const known = key && charges.find(charge => charge.key === key);
      const charge = known || { id: `ch_${charges.length + 1}`, paymentId, amountCents, key };
      if (!known) charges.push(charge);
      if (timeouts > 0) {
        timeouts--;
        throw new Error('provider timeout');
      }
      return charge.id;
    },
  };
}
