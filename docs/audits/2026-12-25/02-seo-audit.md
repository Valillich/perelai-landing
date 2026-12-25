# SEO / GSC / GEO: аудит perelai.com (2026-12-25)

Режим: read-only. Скиллы: seo, seo-audit, seo-technical, seo-sitemap, seo-hreflang, seo-programmatic, seo-schema, seo-content, seo-geo, seo-agentic. Данные: MCP `google-search-console`. Общая оценка: 68/100.

| Категория | Вес | Оценка |
|---|---:|---:|
| Technical | 22% | 74 |
| Content / E-E-A-T | 23% | 72 |
| On-page и hreflang | 20% | 54 |
| Schema | 10% | 58 |
| Performance (по коду) | 10% | 85 |
| AI/Agentic | 10% | 76 |
| Images | 5% | 84 |

Полевых CrUX-данных нет (мало трафика); оценка performance по коду.

## 1. Живые данные GSC
Ресурсы: `sc-domain:perelai.com`, `sc-domain:perelai.app` (0 кликов, 0 показов, 0 sitemaps).

| Период | Клики | Показы | CTR | Позиция |
|---|---:|---:|---:|---:|
| 2026-11-25..12-22 (28д) | 3 | 227 | 1,32% | 7,5 |
| 2026-10-28..11-24 (пред. 28д) | 2 | 79 | 2,53% | 4,6 |
| 90д final (09-24..12-22) | 7 | 316 | 2,22% | 6,8 |
| 90д all (09-26..12-24) | 7 | 326 | 2,15% | ~7,5 |

Падений и деградации нет. 52 URL получили показы.

Бренд (`brand_split`, 90д): brand 2 запроса, 1 клик, 3 показа; non-brand видимых 23 запроса, 1 клик (`compliance`), 36 показов; анонимизированные: 5 кликов (71%), 277 показов (88%).

Страницы (90д all):
| URL | Клики | Показы | Поз. | Заметка |
|---|---:|---:|---:|---|
| `/` | 4 | 75 | 8,2 | |
| `/install` | 0 | 56 | 5,9 | 0 кликов |
| `/uk` | 0 | 53 | 5,1 | 0 кликов |
| `/legal/privacy` | 0 | 35 | 6,9 | запросы «parhelia …» |
| `/legal/billing` | 2 | 31 | 4,5 | больше показов, чем `/pricing` (12) |
| `/legal/terms` | 0 | 22 | 5,8 | |
| `/ru` | 0 | 19 | 5,9 | |
| `/for-music-teachers` | 0 | 12 | 12,3 | лидер ниш |
| `/pricing` | 0 | 12 | 5,0 | |
| `/for-salons` | 0 | 11 | 4,8 | |
| `/for-independent-colorists` | 0 | 6 | 7,0 | |
| `/for-lash-artists` | 0 | 4 | 23,0 | |

Устройства: mobile 204 показа (62,6%), 4 клика, CTR 1,96%, поз. 5,8 (за 28 дней: 146 показов, 1 клик, CTR 0,68%); desktop 122 показа, 3 клика, CTR 2,46%, поз. 10,5.
Страны: США 3 клика / 106 показов; Украина 0 / 58; Германия 1 / 10 (поз. 3,9); Таиланд 2 / 4 (поз. 1,0); Канада 1 / 4.

Sitemaps: `list_sitemaps` вернул 0 (карта обнаружена через robots.txt, в GSC не зарегистрирована).

`index_inspect` (12 URL): 10 PASS (indexed, mobile, canonical совпадает), Breadcrumbs на `/install`, `/for-independent-colorists`, `/for-salons`, `/ru/for-salons`; на `/pricing` rich results нет. `/for-personal-trainers` 404 (последний обход 2026-11-03, источники: `/es`, `http://perelai.com/`). `/tr/for-massage-therapists` (отключённая ниша) получает показы (поз. 48). `/llms.txt` «URL is unknown to Google».

## 2. Быстрые точки роста
1. Запрос «flame for independent colorists pricing» на `/for-independent-colorists`, поз. 9,0. На странице и в метаданных нет цен: добавить блок/ссылку на `/pricing`, $19 SOLO, $29 STUDIO, триал 21 день, и `Offer` в схеме.
2. Показы без кликов: `/uk` (53, поз. 5,1), `/install` (56, поз. 5,9), `/pricing` (12). `<title>` у `/pricing` 17 символов («Pricing — Perelai»).
3. Каннибализация (`find_cannibalization`, 4 случая): запрос `perelai` делят `/`, `/install` (поз. 1), `/legal/terms` (4), `/legal/booking-terms` (5), `/pricing` (6), `/legal/billing` (8); `perlai salon`: `/pl` (1) против `/` (10) вместо `/for-salons`.
4. Размытие бренда: ≥9 запросов «parhelia …» ведут на `/legal/privacy`; Google путает Perelai с Parhelia (также panelay, paralai, parelya, perialh, perilare, perilay). Лечится сильной сущностью `Organization` и внешними профилями.

## 3. Техническое SEO, sitemap, hreflang
**3.1 [P0] 56 непереведённых дублей `/legal/*`** (≈32% sitemap; 63 legal-URL из 173).
Файлы: `app/sitemap.ts` (L7-42), `app/[locale]/legal/[document]/page.tsx` (L22-70), `lib/legal/loader.ts` (L77-86), `components/legal/legal-document-page.tsx` (L114-138).
Суть: в `content/legal/` есть только `en/` (billing, booking-terms, cookies, dpa, privacy, subprocessors, terms). `resolveLegalLanguage` всегда отдаёт `"en"`, а роут генерирует 7×9=63 URL с самореферентным canonical, полным hreflang-кластером на 9 языков, `<html lang={locale}>` и `inLanguage` в JSON-LD. В GSC уже проиндексированы `/ru/legal/subprocessors`, `/de/legal/cookies`, `/de/legal/subprocessors`, `/es/legal/cookies`, `/fr/legal/booking-terms`, `/pl/legal/privacy`, `/pt/legal/dpa`, `/tr/legal/privacy`, `/uk/legal/terms`.
Исправление: в sitemap и hreflang только реально переведённые локали (сейчас `["en"]`); на непереведённых локализованных маршрутах `robots: {index:false, follow:true}` и canonical на `/legal/<slug>`.

**3.2 [P1] sitemap**: `machineReadablePaths` (`/llms.txt`, `/pricing.md`) в sitemap (`app/sitemap.ts` L16-48); `/pricing.md` (`app/pricing.md/route.ts` L5-11) без `X-Robots-Tag: noindex` и `Link: <https://perelai.com/pricing>; rel="canonical"`. Нет `lastmod` ни у одной из 173 записей (источники: `generatedAt` в `data/niche-catalog.generated.json`, `effectiveDate` в `content/legal/en/*.md`); `priority` и `changeFrequency` Google игнорирует.

**3.3 [P1] Редирект 307 по Accept-Language на `/`** (`proxy.ts` L38-66, `i18n/paths.ts` L25-42). `/` одновременно en и x-default. Googlebot без заголовка получает 200. Браузеры с `Accept-Language` ≠ en без cookie `NEXT_LOCALE` получают 307 на `/{locale}`; `/en` даёт 308 на `/`, затем 307. На `/` нет `Vary: Accept-Language, Cookie`.

**3.4 [P2]**: `lib/machine-readable.ts` L124-125 ссылается на редиректные `/terms`, `/privacy`; редиректы продублированы в `next.config.mjs` L33-47 и в `app/[locale]/terms/page.tsx` и др.; `RESERVED_SLUGS` (`config/niche-pages.ts` L34-53) без `pt`, `tr`, `refund-policy`, `legal-preview`.

## 4. Schema, метаданные, programmatic
**4.1 JSON-LD**
1. `/pricing` без JSON-LD (`app/[locale]/pricing/page.tsx` L29-35).
2. `SoftwareApplication` без `offers` (`lib/structured-data.ts` L37-63). Источник цен: `content/pricing.ts`: SOLO 19 USD/мес, STUDIO 29 USD/мес, триал 21 день без карты. Использовать `Offer` ×2 или `AggregateOffer` (lowPrice 19, highPrice 29, USD, offerCount 2). Без aggregateRating/review.
3. `@id` `https://perelai.com/#website` один, но `inLanguage` меняется по локали (L7-35): сделать `inLanguage: PUBLISHED_LOCALES` или отдельный `WebPage` с `isPartOf`.
4. `Organization` (L16-24) содержит только name, url, logo: добавить `description`, `email`/`contactPoint` (support@perelai.app, `lib/legal/production-identity.ts` L19-23), `address` (Lviv, UA), `sameAs`.
5. `FAQPage` на `/` (`app/[locale]/page.tsx` L51): FAQ rich results не показываются с 07.05.2026; удалять не нужно, расширять бессмысленно.

**4.2 Programmatic (9 ниш × 9 локалей = 81 страница)**
1. [P0] `scripts/check-uniqueness.mjs` L55: `locales = ["en","uk","pl","ru"]`, 5 локалей (es, fr, de, pt, tr; 45 страниц) не проверяются. `checkUniquenessForPages(getEnabledNichePages(), PUBLISHED_LOCALES)` нашёл 2 нарушения: `[fr] premium-colorist vs lash-artist` 43,4% и `[pt]` 40,9% при пороге 40%. Jaccard считается по множеству токенов с `mockData`, без `meta`.
2. [P1] `<title>` шаблонные, 19–36 из 60 символов: barbers 19, nail-artists 24, photographers 25, makeup-artists / music-teachers / career-coaches 26, salons («hair salon owners») 29, independent-colorists 33, lash-artists 36. Нет слов категории (booking, scheduling, payment tracking); профессия есть только в eyebrow, не в H1.
3. [P1] `NicheMenu` (`components/landing/niche-menu.tsx` L25-84) не подключён в `landing-header.tsx` L53-103; на нишах нет «Related trades» и ссылки на `/pricing`. Дубль H2/H3 в `niche-page.tsx` L96-106. `/for-salons`: `hair-salon/en.ts` L7-53 «NOT PUBLISHED» при `enabled:true` и мок `colorist-workspace`.

## 5. GEO и агенты
**5.1 robots (`app/robots.ts` L4-17)**
| Бот | Назначение | Сейчас | Нужно |
|---|---|---|---|
| OAI-SearchBot | цитирование ChatGPT Search | под `*` | явный allow |
| Claude-SearchBot | поиск Claude | под `*` | явный allow |
| Claude-User | браузинг по запросу | нет | явный allow |
| Applebot | Siri/Spotlight | нет | явный allow |
| PerplexityBot | Perplexity | allow | оставить |
| GPTBot, ClaudeBot, Google-Extended | обучение | allow | оставить (политика обучения отдельно) |

**5.2 `/llms.txt`, `/pricing.md`** (`lib/machine-readable.ts` L41-171): сильные — цены 4 рынков (US, UA, CA, AU), лимиты SOLO/STUDIO, блок «What Perelai is not», 46-словный ответ про App Store/Google Play (`devicesEn.faq.a1`). Исправить: L72 «Initial GTM niche: independent colorists…» устарело (в проде 9 ниш); L44 и L117 ниши как относительные пути, нужны Markdown-ссылки `- [Title](https://perelai.com/for-...): desc`; L124-125 `/terms`, `/privacy` → `/legal/terms`, `/legal/privacy`; `app/pricing.md/route.ts` L6-10 добавить noindex и canonical.

**5.3 Citability/агенты**: в `components/homepage/hero.tsx` L29-86 DOM: H1, затем `HeroShowcase`, затем eyebrow (визуально над H1 через `lg:row-start-2`) и body. Вводное описание разорвано демо. В H1 и `hero.body` нет названия «Perelai» и типа продукта (web app); ~44% цитат ИИ берутся из первых 30% страницы.

## 6. План
**P0**
| # | Задача | Файл | Verify |
|---|---|---|---|
| P0.1 | Убрать 56 дублей legal из индекса, sitemap, hreflang | `app/sitemap.ts`, `app/[locale]/legal/[document]/page.tsx` | sitemap 173 → ~115 URL; в GSC исчезает каннибализация `perelai` и шум `parhelia` |
| P0.2 | Проверка уникальности на всех 9 локалях и исправить fr/pt <40% | `scripts/check-uniqueness.mjs` L55 → `PUBLISHED_LOCALES`; `content/niches/{premium-colorist,lash-artist}/{fr,pt}.ts` | `pnpm check:uniqueness` зелёный, 81 страница |
| P0.3 | Отправить sitemap в GSC (вручную владельцем) и убрать из неё `/llms.txt`, `/pricing.md`, добавить `lastmod`, удалить priority/changeFrequency, noindex+canonical на `/pricing.md` | `app/sitemap.ts`, `app/pricing.md/route.ts` | `list_sitemaps` показывает 1 карту без ошибок |
| P0.4 | Явные allow для OAI-SearchBot, Claude-SearchBot, Claude-User, Applebot | `app/robots.ts` | `/robots.txt`, `tests/seo-surface.test.ts` |

**P1**
| # | Задача | Файл | Эффект |
|---|---|---|---|
| P1.1 | JSON-LD на `/pricing`, `offers` в `SoftwareApplication`, исправить `#website`, расширить `Organization` | `lib/structured-data.ts`, `pricing/page.tsx` | валидные rich results, меньше путаницы с Parhelia |
| P1.2 | Переписать `<title>`: ниши до 48–58 символов с категорией (напр. «Appointment, Client & Payment App for Barbers — Perelai»), `/pricing`: «Pricing: 21-Day Free Trial, $19 SOLO & $29 STUDIO — Perelai» (до 60 символов, на 9 языков) | `messages/*/pricing.json`, `content/niches/*` | рост мобильного CTR с 0,68% |
| P1.3 | Подключить `NicheMenu` или блок Related trades, ссылка на `/pricing` на нишах, убрать дубль H2/H3 | `landing-header.tsx`, `niche-page.tsx` L94-230 | перелинковка 81 страницы, интент «pricing» |
| P1.4 | `Vary: Accept-Language, Cookie` на `/` | `proxy.ts` L47-66 | нет кэш-коллизий; сохранить возможность выбрать en |

**P2**: DOM-порядок hero (`hero.tsx` L29-90, согласовать с UI-агентом); обновить `/llms.txt`; `RESERVED_SLUGS`, дубли редиректов, мок `/for-salons`; внешние профили бренда (LinkedIn, YouTube, GitHub, ProductHunt, SaaS-каталоги) в `Organization.sameAs`; Bing Webmaster Tools и IndexNow.
