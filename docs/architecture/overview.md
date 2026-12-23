# Payments architecture

`src/payments.mjs` owns payment states: `authorized`, then `captured`, then `refunded`. Amounts are whole cents. `src/provider.mjs` is a fake card provider that keeps its charges in memory and can be told to time out. Each capture carries a key, and the provider answers a repeated key with the first charge. `src/server.mjs` owns HTTP routing and listens on this computer only.

Payments are lost on restart. Order ids are only checked for their form until atlas-commerce-api has orders to look up.
