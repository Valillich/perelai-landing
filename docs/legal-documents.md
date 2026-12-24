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
lastReviewedDate: "2027-01-15"
status: approved
sourceLocale: en
approvedBy: "owner-..."
---
```

- `version` and `effectiveDate` of a Ukrainian text must equal those of the English one. A new English
  version therefore needs the Ukrainian text in the same release.
- `sourceLocale` stays `en` in a translation. It does not say which language prevails.
- Site links stay unprefixed, `/legal/privacy`. The page adds `/uk` in a Ukrainian text.
- `{{TOKENS}}` and the `[Render only if appointed: …]` blocks are the same in both languages and are
  filled from the same `NEXT_PUBLIC_LEGAL_*` values.

## Installing a packet

1. Put the approved files into `en/` and `uk/`. All seven Ukrainian files go together.
2. Run `pnpm legal:manifest --write`. It fills `versions.json` and `uk/versions.json` from the front
   matter; `sha256` covers the text after the tokens are filled in, without the front matter.
3. Run `pnpm legal:manifest`, the tests and a production build.

The build stops, instead of showing English, when a Ukrainian text is a draft, has `[TBD]`, is not in
`uk/versions.json`, differs from its hash, has another version than the English text, or is approved
but missing.

## Archive

An archive is a plain copy of `versions.json`, `en/` and `uk/` with its `versions.json`. Check one with
`pnpm legal:manifest --dir <path>`. Older archives have no `uk` folder and stay valid.
