/**
 * Copies the legal documents of a published commit into content/legal-archive,
 * where /legal/<document>/<version> serves them.
 *
 *   pnpm legal:archive origin/main   # run before a new version replaces the published one
 *
 * Texts are stored with the operator's details filled in. Each must match the hash
 * approved in that commit. A version that is already archived is never rewritten.
 */
import { execFileSync } from "node:child_process"
import { existsSync, mkdirSync, writeFileSync } from "node:fs"
import path from "node:path"
import { getLegalArchiveDir, loadArchiveManifest } from "../lib/legal/archive"
import { computeDocumentHash } from "../lib/legal/hash"
import { interpolateLegalTokens } from "../lib/legal/interpolate"
import { localizeLegalIdentity, PRODUCTION_LEGAL_IDENTITY } from "../lib/legal/production-identity"
import { parseAndValidateLegalMarkdown } from "../lib/legal/schema"
import { LEGAL_DOCUMENT_SLUGS, LEGAL_LANGUAGES, slugToManifestKey, type LegalApprovalManifest } from "../lib/legal/types"

const ref = process.argv[2]
if (!ref || ref.startsWith("-")) throw new Error("Name the published commit: pnpm legal:archive origin/main")

const git = (...args: string[]) => execFileSync("git", args, { encoding: "utf8", maxBuffer: 64 * 1024 * 1024 })
const read = (file: string) =>
  git("ls-tree", "--name-only", ref, "--", file).trim() ? git("show", `${ref}:${file}`) : null

for (const language of LEGAL_LANGUAGES) {
  const approvals = read(`content/legal/${language === "en" ? "" : `${language}/`}versions.json`)
  if (!approvals) continue
  const manifest = JSON.parse(approvals) as LegalApprovalManifest
  const archive = loadArchiveManifest(language)
  const dir = path.join(getLegalArchiveDir(), language)

  for (const slug of LEGAL_DOCUMENT_SLUGS) {
    const entry = manifest[slugToManifestKey(slug)]
    const name = `${language}/${slug} ${entry?.version}`
    const raw = read(`content/legal/${language}/${slug}.md`)
    if (!entry?.version || !raw) throw new Error(`${name}: not published in ${ref}`)
    if (archive[slug]?.some((known) => known.version === entry.version)) {
      console.log(`${name}: already archived`)
      continue
    }

    const { frontMatter, body } = parseAndValidateLegalMarkdown(raw, slug)
    const text = interpolateLegalTokens(body, localizeLegalIdentity(PRODUCTION_LEGAL_IDENTITY, language))
    if (frontMatter.version !== entry.version || computeDocumentHash(text) !== entry.sha256) {
      throw new Error(`${name}: the text in ${ref} is not the approved one`)
    }

    const file = path.join(dir, slug, `${entry.version}.md`)
    if (existsSync(file)) throw new Error(`${file} exists without an entry in versions.json`)
    mkdirSync(path.dirname(file), { recursive: true })
    writeFileSync(file, raw.slice(0, raw.length - body.length) + text)
    archive[slug] = [...(archive[slug] ?? []), entry].sort((a, b) => b.version.localeCompare(a.version))
    writeFileSync(path.join(dir, "versions.json"), `${JSON.stringify(archive, null, 2)}\n`)
    console.log(`${name}: archived`)
  }
}
