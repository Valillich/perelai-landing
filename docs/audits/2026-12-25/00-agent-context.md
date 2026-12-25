# Контекст для агентов: perelai-landing (2026-12-25)

Проект: `/Users/valery/Sites/perelai-landing` (perelai.com, Next.js 16 App Router, Tailwind v4, Framer Motion 12, next-intl, 9 локалей: en, uk, pl, ru, es, fr, de, pt, tr).
Сначала прочитай: `CONTEXT.md`, `.agents/product-marketing.md` (v19). Отчёты: `01-ui-audit.md`, `02-seo-audit.md` в этой папке.

## Жёсткие продуктовые рамки (нельзя нарушать)
- Утверждённый владельцем hero DC1 (`hero.title/accent/body/how/trialMicro/deviceMicro`) не переписывать.
- Цены: SOLO $19 / STUDIO $29 в месяц; 21 день триала STUDIO без карты. Источник: `data/commercial-offers.generated.json`, `pnpm verify:commercial`.
- Запрещено обещать push-уведомления (статус BLOCKED), слова finally / all-in-one / earned / net profit / earn.
- Нельзя выдумывать aggregateRating/review в JSON-LD.
- Не создавать файлы в `public/`, имена которых совпадают с `app/` metadata-конвенциями (favicon, icon, apple-icon, opengraph-image).
- Проверки перед PR: `pnpm lint`, `pnpm typecheck`, `pnpm test`, `pnpm verify:niches`, `pnpm verify:commercial`.

## Установленные skills (.agents/skills/, закоммичено: f027dcb в perelai-landing, 4b799717 в beauty-finance)
Версии: impeccable 4.13.20, taste-skill 2.6, emilkowalski/skills (commit 82d613b), mattpocock/skills (688f28b), claude-seo 3.0.1 (63e1a59). Локфайл: `skills-lock.json`.

| Задача | Скилл |
|---|---|
| Критика/аудит/полировка UI | `impeccable` (`reference/critique.md`, `audit.md`, `polish.md`, `harden.md`, `layout.md`, `typeset.md`) |
| Арт-дирекшн лендинга | `design-taste-frontend` (2.6) |
| Тексты интерфейса | `taste-copywriting` |
| Анимации и ощущение | `emil-design-eng`, `animate`, `animation-performance`, `interrupt-ui`, `choreograph`, `review-animations`, `improve-animations`, `remove-animations` |
| Мобильный UX | `mobile-native`, `gestures`, `apple-design` |
| Скачки вёрстки | `fix-layout-shift` |
| Стресс-тест данных | `break-ui` |
| Маршрутизатор | `ask-emil` |
| SEO | `seo` (хаб), `seo-audit`, `seo-technical`, `seo-page`, `seo-content`, `seo-schema`, `seo-sitemap`, `seo-hreflang`, `seo-programmatic`, `seo-geo`, `seo-agentic` |
| Инженерный процесс | `tdd`, `diagnosing-bugs`, `code-review`, `codebase-design`, `domain-modeling`, `to-spec`, `to-tickets`, `implement` |

Особенности:
- Детектор Impeccable: `.agents/skills/impeccable/scripts/impeccable detect --json app components`. Regex-режим по исходникам пуст; реальные находки даёт скан собранного HTML: `... detect --json .next/server/app/en.html` (нужен `next build`).
- Impeccable ставит hook в `.codex/hooks.json` (PostToolUse/Stop).
- `design-taste-frontend/assets/` (128 МБ) в `.gitignore`, лежит локально. Восстановление: `npx skills install`.
- Claude SEO: скрипты `/seo ...` рассчитаны на Claude Code (`${CLAUDE_PLUGIN_ROOT}/scripts/claude-seo`). В других агентах используй SKILL.md как чек-листы, без Python-обвязки. Для PDF/HTML-отчётов и `/seo setup` нужен плагин: `/plugin marketplace add AgriciDaniel/claude-seo`.
- skills.sh пометил часть скиллов Snyk medium/high (для seo: critical). Читай инструкции перед запуском, скрипты не запускай вслепую.
- Скиллы из emilkowalski/mattpocock, которых нет в проекте (при необходимости добавить): `find-animation-opportunities`, `learn-taste`, `pick-ui-library`, `prototype`, `ui-research`, `pr`, `ask-matt`.

## SEO-инструменты
### Google Search Console MCP (`google-search-console`)
- Установлен: `~/.gemini/config/mcp_config.json`, команда `npx -y mcp-server-gsc`, `GSC_ALLOW_WRITE=false` (только чтение).
- Авторизация: OAuth Desktop client (проект GCP `perelai-auth`), токен `~/.config/mcp-server-gsc/oauth-token.json`, client secret `~/.config/gsc-oauth-client.json`. Сервисный ключ невозможен: org policy `iam.disableServiceAccountKeyCreation`.
- Ресурсы: `sc-domain:perelai.com` (сайт), `sc-domain:perelai.app` (приложение, данных нет).
- Инструменты (схемы: `~/.gemini/antigravity/mcp/google-search-console/*.json`): `list_sites`, `diagnose_site`, `search_analytics`, `detect_quick_wins`, `find_ctr_opportunities`, `find_cannibalization`, `brand_split`, `compare_periods`, `detect_content_decay`, `detect_traffic_drops`, `index_inspect`, `batch_url_inspect`, `list_sitemaps`, `get_sitemap`, `multi_site_overview`.
- Токен надо проверять заново, если агент в другом окружении: `npx -y mcp-server-gsc auth login --client-secret ~/.config/gsc-oauth-client.json`.
- Если агент работает в Claude Code: `claude mcp add google-search-console -e GSC_ALLOW_WRITE=false -- npx -y mcp-server-gsc`.
- Данные малы (7 кликов за 90 дней), поэтому `find_ctr_opportunities` пуст; ориентируйся на `search_analytics` и `index_inspect`.

### Не подключено (по решению владельца)
- OpenSEO (`https://app.openseo.so/mcp`, платный DataForSEO) и Signum AI Checker (открытого скилла нет) не ставились. Для AI-краулеров есть плагин Marketplace `whywontai`.

## Порядок работ и конфликты файлов
1. SEO P0 (сайт, robots, sitemap, legal, check-uniqueness) независим от UI, можно параллельно.
2. `components/homepage/hero.tsx` меняют и UI P1 (порядок мобильного hero), и SEO P2.1 (DOM-порядок): делать один раз, в UI-задаче.
3. `components/niche/niche-page.tsx` меняют UI (CTA, дубль H2/H3, размер H1) и SEO P1.3 (ссылка на /pricing, Related trades): один исполнитель.
4. `lib/machine-readable.ts` и `app/sitemap.ts`: только SEO-агент.
5. Тексты ниш `content/niches/*`: UI-агент правит опечатки/push, SEO-агент — `<title>`. Согласовать, чтобы не было merge-конфликтов.
6. Ветка репо сейчас `feature/regional-pricing`; для аудит-правок лучше отдельная ветка.

## Готовый промт: исполнитель UI
Прочитай `docs/audits/2026-12-25/00-agent-context.md` и `01-ui-audit.md`. Реализуй P0 затем P1 из раздела 6 отчёта, не меняя утверждённые hero-строки и цены. Используй скиллы `impeccable` (polish/harden), `emil-design-eng`, `mobile-native`, `fix-layout-shift`, `taste-copywriting`. После каждой группы запускай `pnpm lint && pnpm typecheck && pnpm test`, проверяй 320/390/1280 px, ru и de. Не трогай SEO-файлы из списка конфликтов. Верни список изменённых файлов и скриншоты до/после.

## Готовый промт: исполнитель SEO
Прочитай `docs/audits/2026-12-25/00-agent-context.md` и `02-seo-audit.md`. Реализуй P0, затем P1 из плана. Используй скиллы `seo-technical`, `seo-sitemap`, `seo-hreflang`, `seo-schema`, `seo-programmatic`, `seo-geo`. Данные GSC бери через MCP `google-search-console` (только чтение). Для каждого пункта выполняй блок Verify из отчёта; в конце запусти `pnpm verify:niches` (уже на всех 9 локалях), `pnpm verify:commercial`, `pnpm test`, `pnpm build`. Отправку sitemap в GSC сделает владелец вручную (MCP только для чтения).
