# Atlas Payments

> **DEMO:** Fictional payments for Atlas Commerce. No real company, customers, cards or money.

Authorizes, captures and refunds pretend payments against a fake card provider in this repository. Node 22 or later, no dependencies.

```sh
npm test
npm start
```

It listens on http://127.0.0.1:4300, on this computer only.

| Request | Does |
|---|---|
| `POST /v1/payments` with `{"orderId":"order-1001","amountCents":3600}` | authorizes |
| `POST /v1/payments/{id}/capture` | takes the authorized amount |
| `POST /v1/payments/{id}/refund` | gives back what's left, or part of it with `{"amountCents":1000}` |

Known problem: a capture that times out at the provider can charge twice when it's sent again. See the open issues before you build on this.

Tests run through the shared workflow in [atlas-platform](https://github.com/Qortara-Demo/atlas-platform). Order ids will come from [atlas-commerce-api](https://github.com/Qortara-Demo/atlas-commerce-api). See the [architecture](ARCHITECTURE_INDEX.md) and [what governance still needs](docs/governance-preparation.md).
