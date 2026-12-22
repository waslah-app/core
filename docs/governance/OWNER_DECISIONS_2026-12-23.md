# Owner decisions — 2026-12-23 (second WASLA batch)

Recorded from the owner directive of 2026-12-23. Only the decisions that bind
CORE are listed. They are settled and are not reopened by audits or ADRs.

| # | Decision | Effect in CORE |
| --- | --- | --- |
| §2.1 | WASLA Trust is the sole owner of the trust network. | ADR 0028 stands; ADR 0039 freezes the legacy write route. |
| §2.2 | CORE owns the shared money engine; each product keeps an independent ledger. | ADR 0029 stands. |
| §2.3 | Each product owns its own identity; no automatic linking. | ADR 0027, ADR 0038 stand. |
| §2.6 | Tap and Moyasar are Sandbox only. | No live provider configuration in CORE. |
| §2.7 | Partial refunds are refused by default until remaining-amount measurement is reliable. | No change in this batch. |
| §3 | `POST /v1/trust/commands` answers `410 TRUST_MOVED`; no deletion of history, no destructive migration; contracts, tests and consumers updated; reads stay until a transition plan is approved; separate PR with independent review. | ADR 0039, waslah-app/core#185. |
