/**
 * Recomputes the approval manifest hashes for approved legal documents.
 *
 *   pnpm legal:manifest               # verify content/legal (exit 1 on drift)
 *   pnpm legal:manifest --write       # write hashes for documents already marked approved
 *   pnpm legal:manifest --dir <path>  # the same for an archive or a prepared packet
 *
 * English texts are approved in versions.json, Ukrainian ones in uk/versions.json.
 * Without a uk folder only English is checked; with one, all seven texts are required.
 *
 * Hashes are computed against PRODUCTION_LEGAL_IDENTITY, the snapshot the
 * production NEXT_PUBLIC_LEGAL_* environment must match. Writing never marks a
 * document approved: status, version and approvedBy come from its front matter.
 */
import { existsSync, writeFileSync } from "node:fs"
import path from "node:path"
import {
  getApprovalManifestPath,
  getDefaultLegalContentDir,
  loadApprovalManifest,
  loadLegalDocument,
} from "../lib/legal/loader"
import { PRODUCTION_LEGAL_IDENTITY } from "../lib/legal/production-identity"
import { LEGAL_DOCUMENT_SLUGS, LEGAL_LANGUAGES, slugToManifestKey } from "../lib/legal/types"

const write = process.argv.includes("--write")
const dirIndex = process.argv.indexOf("--dir")
if (dirIndex !== -1 && !process.argv[dirIndex + 1]) throw new Error("--dir needs a path")
const contentDir = dirIndex === -1 ? getDefaultLegalContentDir() : path.resolve(process.argv[dirIndex + 1])
const MANIFEST_REASONS = new Set(["APPROVAL_HASH_MISMATCH", "MANIFEST_UNPOPULATED", "VERSION_MISMATCH", "DATE_INVALID"])
const problems: string[] = []

for (const language of LEGAL_LANGUAGES) {
  if (language !== "en" && !existsSync(path.join(contentDir, language))) continue
  const current = loadApprovalManifest(contentDir, language)
  const next = { ...current }

  for (const slug of LEGAL_DOCUMENT_SLUGS) {
    const name = `${language}/${slug}`
    if (!existsSync(path.join(contentDir, language, `${slug}.md`))) {
      problems.push(`${name}: the text is missing`)
      continue
    }
    const { frontMatter, renderedHash, verification } = loadLegalDocument(slug, {
      language,
      contentDir,
      identity: PRODUCTION_LEGAL_IDENTITY,
      manifest: current,
      isProduction: false,
    })

    if (frontMatter.status !== "approved") {
      problems.push(`${name}: status is '${frontMatter.status}'`)
      continue
    }

    next[slugToManifestKey(slug)] = {
      version: frontMatter.version,
      effectiveDate: frontMatter.effectiveDate,
      ...(frontMatter.existingCustomersFrom ? { existingCustomersFrom: frontMatter.existingCustomersFrom } : {}),
      sha256: renderedHash,
      approvalRef: frontMatter.approvedBy ?? "",
    }

    for (const reason of verification.blockedReasons) {
      if (write && MANIFEST_REASONS.has(reason.code)) continue
      problems.push(`${name}: [${reason.code}] ${reason.message}`)
    }
    console.log(`${name.padEnd(17)} ${frontMatter.version} ${frontMatter.effectiveDate} ${renderedHash}`)
  }

  if (write) {
    const manifestPath = getApprovalManifestPath(contentDir, language)
    writeFileSync(manifestPath, `${JSON.stringify(next, null, 2)}\n`)
    console.log(`Wrote ${path.relative(process.cwd(), manifestPath)}\n`)
  }
}

if (problems.length > 0) {
  console.error(`\n${problems.join("\n")}`)
  process.exit(1)
}
