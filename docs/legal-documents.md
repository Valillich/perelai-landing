# Legal documents: files, languages, approval

The site reads seven documents from `content/legal`: `terms`, `privacy`, `dpa`, `booking-terms`,
`cookies`, `subprocessors`, `billing`.

```
content/legal/
  versions.json          approvals of the English texts
  en/<document>.md
  uk/versions.json       approvals of the Ukrainian texts, same shape
  uk/<document>.md
```

The `uk` folder is optional. Without it `/uk/legal/*` shows the English text with the notice from
`messages/uk/legal.json`. With it `/uk/legal/*` shows the Ukrainian text, Ukrainian page labels and no
notice. Every other locale always reads English. No code change is needed to install the folder.

## Fields

Both languages use the same front matter:

```
---
document: terms
version: "2027-01-15.1"
effectiveDate: "2027-01-15"
existingCustomersFrom: "2027-02-15"
lastReviewedDate: "2027-01-15"
status: approved
sourceLocale: en
approvedBy: "owner-..."
---
```

- `existingCustomersFrom` is optional: the day the version starts to apply to customers who accepted an
  earlier one, at least 30 days after `effectiveDate`. The page shows it with a short note. It must be the
  same day as `existingCustomersFrom` in the app's release list. Leave it out of a minor version and of
  `booking-terms` and `cookies`, which customers do not accept.
- `version` and both dates of a Ukrainian text must equal those of the English one. A new English
  version therefore needs the Ukrainian text in the same release.
- `sourceLocale` stays `en` in a translation. It does not say which language prevails.
- Site links stay unprefixed, `/legal/privacy`. The page adds `/uk` in a Ukrainian text.
- `{{TOKENS}}` and the `[Render only if appointed: …]` blocks are the same in both languages and are
  filled from the same `NEXT_PUBLIC_LEGAL_*` values.

## Installing a packet

1. Archive what is published now, before replacing it: `pnpm legal:archive origin/main`. See below.
2. Put the approved files into `en/` and `uk/`. All seven Ukrainian files go together.
3. Run `pnpm legal:manifest --write`. It fills `versions.json` and `uk/versions.json` from the front
   matter; `sha256` covers the text after the tokens are filled in, without the front matter.
4. Run `pnpm legal:manifest`, the tests and a production build.

The build stops, instead of showing English, when a Ukrainian text is a draft, has `[TBD]`, is not in
`uk/versions.json`, differs from its hash, has another version than the English text, or is approved
but missing.

## Published archive

`content/legal-archive/<language>/<document>/<version>.md` holds every version that was in force, starting
with `2026-11-01.2`. `/legal/<document>/<version>` shows them with a link to the current version, and the
current page lists them. They have `noindex` and are not in the sitemap. On `/uk` a version that was
published only in English is shown in English.

`pnpm legal:archive <commit>` copies the versions of a published commit and checks each against the hash
approved there. The operator's details are filled in, so changing them later does not change old texts. The
build stops if an archived text differs from its hash. **Never edit these files.**

## Archive of a packet

An archive is a plain copy of `versions.json`, `en/` and `uk/` with its `versions.json`. Check one with
`pnpm legal:manifest --dir <path>`. Older archives have no `uk` folder and stay valid.
