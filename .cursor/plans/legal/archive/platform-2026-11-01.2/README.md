# Superseded 2026-11-01.2 platform packet (prior to Release B deposit-flow update)

Snapshot of the canonical legal sources and `versions.json` manifest taken on `2026-11-21` before
preparing the `2026-11-21.1` Release B deposit-flow updates to `booking-terms.md`, `privacy.md`,
and `dpa.md`.

Contents of this archive:

- `terms.md`, `privacy.md`, `dpa.md`, `booking-terms.md`, `cookies.md`, `subprocessors.md`: version
  `2026-11-01.2` (effective `2026-11-01`, `owner-platform-legal-evidence-20261017`).
- `billing.md`: version `2026-11-17.1` (effective `2026-11-17`, `owner-paddle-purchase-20261117`).
- `versions.json`: exact approval manifest active prior to Release B edits.

Acceptances and booking/purchase evidence recorded against these versions stay valid historical
records and must not be rewritten.

## Reproducing historical hashes

All seven documents in this archive render against `PRODUCTION_LEGAL_IDENTITY` in
`lib/legal/production-identity.ts` without modification and match `versions.json` exactly.

From the landing repository root, this read-only check verifies all seven archived documents:

```sh
pnpm exec tsx -e 'import { loadAllLegalDocuments } from "./lib/legal/loader"; import { PRODUCTION_LEGAL_IDENTITY } from "./lib/legal/production-identity"; const docs = loadAllLegalDocuments({ contentDir: ".cursor/plans/legal/archive/platform-2026-11-01.2", identity: PRODUCTION_LEGAL_IDENTITY, isProduction: true }); for (const [slug, doc] of Object.entries(docs)) console.log(slug, doc.frontMatter.version, doc.renderedHash);'
```
