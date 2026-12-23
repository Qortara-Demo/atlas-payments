# Governance preparation

Status: draft, not Qortara-qualified.

On 2026-12-23 Qortara Logic's hosted repository preparation supplied the drafts in this repository: `AGENTS.md`, `CLAUDE.md`, `GOVERNANCE.md`, `SECURITY.md`, `ARCHITECTURE_INDEX.md` and the `.qortara` folder. `docs/README.md` started from its draft and now lists the pages that exist.

- **Still open for the owner:** the accountable owner, how decisions and amendments are made, where to report a vulnerability, who responds, and which versions get fixes. They read NOT_ESTABLISHED until the owner decides. Issue #1 tracks them.
- **Not run:** `qortara check repository-documents`, `qortara check architecture-index` and `qortara check all`. They need the native runtime, which this demo doesn't have. The hosted structure check covers only part of the first two and is never a pass.
- **Empty on purpose:** `.qortara/ledger.jsonl` and `.qortara/shadow.jsonl`. Only Qortara's own recording path may add records. Nobody may write them by hand.

This is a fictional public demo. Don't put secrets, customer data or private evidence in files, issues or workflow logs.
