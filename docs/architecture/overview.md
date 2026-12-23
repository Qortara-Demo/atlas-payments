# Payments architecture

`src/payments.mjs` owns payment states: `authorized`, then `captured`, then `partly-refunded` or `refunded`. Amounts are whole cents. `src/provider.mjs` is a fake card provider that keeps its charges in memory and can be told to time out. `src/server.mjs` owns HTTP routing and listens on this computer only.

Payments are lost on restart. Order ids are only checked for their form until atlas-commerce-api has orders to look up.
