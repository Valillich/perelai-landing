# Testing region detection

## Why a VPN does not change the currency

`lib/region.ts` never looks at the visitor's IP address. Detection runs entirely in the browser.
Example amounts in the product mocks use this order (plan §LP5):

1. explicit `perelai-market` override (see below)
2. `Intl.DateTimeFormat().resolvedOptions().timeZone`
3. the region subtag of `navigator.language` (`en-GB` → `GB`)
4. the locale's primary market (`uk` → `UA`, `pl` → `PL`, `en` → `US`)
5. `US`

A VPN moves your exit node. It does not change your operating system's timezone or your browser's
language list, so none of the signals above move with it and the currency stays where it was. This
is deliberate: server-side geolocation would fork indexable content per region, which plan §LP5
forbids because it fragments ranking signals and risks cloaking. For these mocks the server always renders the
locale's primary market, so the built HTML is byte-identical across regions; the client corrects it
after mount.

## Subscription prices on `/pricing`

`lib/pricing-market.ts` picks the country for the CF-17 price, in this order:

1. `?market=` in the current address, for a check only
2. the timezone; a timezone outside US, UA, CA and AU means the US price at once
3. the region subtag of `navigator.language`, when the timezone is missing or names no country (`UTC`,
   a fixed offset)
4. `US`

The page language never selects the price: `/uk/pricing` opened in Stockholm shows USD. Nothing is
read from or written to `localStorage`, so a pin made for the mocks does not change the price. The
server renders the US price invisibly in its final place; the browser shows the amount once the
country is known, and a `noscript` rule shows the US price without JavaScript. The country of the
payer is chosen in the app, so this price is an estimate.

The timezone table covers the four countries by IANA `zone.tab` plus older names. Both orders use it.

## Pinning a market for testing

Append `?market=<code>` to any page:

```
http://localhost:3000/for-independent-colorists?market=PL
```

The value is validated against the generated market list, stored in `localStorage['perelai-market']`,
and then applies to the mocks on every page you visit afterwards — so you can pin once and browse
normally. On `/pricing` the parameter works for that address only and is not stored; a country without
its own price shows the US one.

| Value | Effect |
|---|---|
| `?market=PL` | pins Poland (PLN); also `US`, `UA`, `GB`, `CA`, `AU`, `DE`, `FR`, `ES`, `EU` |
| `?market=auto` | clears the pin and returns to automatic detection (`reset` and `clear` also work) |
| unsupported value | ignored; any existing pin is left alone |

The pin is client-only and applied after hydration, so it changes nothing about the prerendered HTML,
the canonical URL or the sitemap.

## Where to see the effect

| Surface | What changes |
|---|---|
| `MockFinanceKpis`, `MockVisitCard`, `MockCalendarMonth` on `/` and `/for-independent-colorists` | amounts reformat with the market currency |
| Plan prices and the country line on `/pricing` | US, UA, CA or AU price with its tax note |

## Testing without the override

To exercise the real detection path, change the signal detection actually reads:

- **timezone** — macOS: System Settings → General → Date & Time → Time Zone; or run Chrome with
  DevTools → ⋮ → More tools → Sensors → Location, which also overrides the timezone.
- **language** — Chrome: Settings → Languages, reorder so the target language is first, then restart
  the tab (`navigator.language` is read at page load).

Clear `localStorage['perelai-market']` first, or the pin will win in the mocks.

## Ukrainian by default

A visitor whose timezone belongs to Ukraine (the same table as for the price) and who has not chosen a
language gets Ukrainian. The IP address is never used. The script is `i18n/ukrainian-visitor.ts`; it runs
in the document head, before the first paint.

| The visitor opens | Result |
|---|---|
| `/` | `/uk`, with the query and the hash kept |
| `/` with a Russian, Polish, … browser | the server answers with `/ru`, `/pl`, …, then the script opens `/uk` |
| `/ru`, `/pl/pricing` or any other address that names its language, and `/en` with an English browser | stays |
| `/pricing`, `/legal/*` | stays, with a link to the Ukrainian version |
| any page after choosing a language in the menu or using that link | the chosen language wins |

`NEXT_LOCALE` holds a language for a year only when the visitor chose it. When the server picks the
language of the entry page from the browser, it writes `auto-ru` there for a minute, so that the script can
tell this visit from someone who opened `/ru` directly; the script removes it at once. Crawlers and
visitors without JavaScript get the page they got before. Cookies set by older builds look like a choice
and are treated as one until they expire.

To test it, override the timezone with `Europe/Kyiv` as described above and clear the cookie `NEXT_LOCALE`.
