# UI / дизайн / анимации / мобильный UX / копирайтинг: аудит perelai-landing (2026-12-25)

Режим: read-only. Источники: impeccable 4.13.20 (critique, audit, detect), design-taste-frontend 2.6, taste-copywriting, emil-design-eng, improve-animations, mobile-native, fix-layout-shift. Прогон выполнен в одном контексте (без изолированных суб-агентов Impeccable), оценка эвристик субъективна.

## 1. Резюме (режим Persuade)
Оценка по эвристикам Нильсена: 28/36 (78%), «Good». Эвристика №9 (Error Recovery) не оценивалась: форм нет.

| # | Эвристика | Балл | Главное |
|---|---|---:|---|
| 1 | Visibility of System Status | 3 | `/pricing`: цены `invisible` до гидрации (`components/pricing/pricing-market.tsx:36,53`); у `NicheFaq` нет индикатора раскрытия (`components/niche/niche-faq.tsx:30`) |
| 2 | Match real world | 3 | Кальки и черновики в RU/DE (`content/niches/premium-colorist/ru.ts:35,72`, `hair-salon/ru.ts:128`) |
| 3 | User control | 4 | «Показать снова», Escape (`lib/use-details-dismiss.ts:27-32`, `components/homepage/hero-demo.tsx:86-91`) |
| 4 | Consistency | 2 | Разные CTA: `/` и `/pricing` «Попробовать бесплатно», `/install` «Создать аккаунт» (`components/devices/device-page.tsx:108`), `/for-*` «Создать рабочее пространство» без триала; цвет текста CTA различается; дубль H2/H3 (`components/niche/niche-page.tsx:91-101`) |
| 5 | Error prevention | 3 | push-обещание в FAQ колориста (`content/niches/premium-colorist/{en,ru,de}.ts:52`); select языка 13px (`components/language-switcher.tsx:78`) |
| 6 | Recognition | 3 | Иконка `/install` без подписи (`components/landing/landing-header.tsx:98-100`); на мобильном карточка до оффера |
| 7 | Flexibility | 3 | `NicheMenu` написан, но не подключён (`components/landing/niche-menu.tsx:25`) |
| 8 | Aesthetic | 3 | Нет загрузки Inter, слабый subtle-text, вложенные карточки |
| 10 | Help | 4 | Блок поддержки по email, инструкция установки на iOS |

Сильное: интерактивные реплики UI с общим состоянием оплат между вкладками (`hero-showcase.tsx:42`, `install-phone-demo.tsx:56`); без тяжёлого blur на iOS (`hero.tsx:45`, `globals.css:445`); `content-visibility: auto` (`globals.css:674`); снятие тревоги переключения («21 день, без автосписания»).

Когнитивная нагрузка: (1) на мобильном демо стоит перед CTA (`hero.tsx:28-120`); (2) `NicheRouter` показывает 8 однотипных карточек в одну колонку (`components/homepage/niche-router.tsx:30`).

Персоны: Casey (телефон 390×844) не видит CTA и строку про 21 день на первом экране. Jordan (с рекламы на `/for-independent-colorists`) видит дубль заголовка, CTA без триала и push в FAQ. Sam (низкий контраст/тёмная тема) не читает subtle-text и видит разные цвета CTA.

## 2. Детектор Impeccable
- Исходники (`detect --json app components`, 128 файлов): 0 срабатываний.
- Собранный HTML (`.next/server/app/{en,ru}.html`, `en/{pricing,install,for-independent-colorists}.html`): 27 срабатываний (`skipped-heading`, `nested-cards`).

Реальные:
1. `skipped-heading` (H1 → H3/H4 до первой H2): `MockInboxSettleDemo.tsx:73,266`, `MockCalendarScreen.tsx:76`, `MockFinanceScreen.tsx:80`, `MockFinanceKpis.tsx:41`. Заменить `<h3>/<h4>` внутри моков на `<p>` с теми же классами. На нишах после `niche-page.tsx:66` сразу `<h3>` календаря.
2. `nested-cards`: ~70% срабатываний ложные (рамка устройства). Реальные: `hero-showcase.tsx:79` + `MockInboxSettleDemo.tsx:58,81`; `MockVisitPrepaymentFlow.tsx:125,172,176` (три `border + bg-card` подряд); `niche-page.tsx:96-101` и `collaboration.tsx:31,47,59`.

Измеренные нарушения:

| Проверка | Где | Значение | Норма | Приоритет |
|---|---|---:|---|---|
| `--subtle-text` light на background | `globals.css:35` (#9ca3af на #f7f8fc): `hero.tsx:114,117`, `setup.tsx:96`, `cta-card.tsx:66,68`, `landing-footer.tsx:95-106`, `device-page.tsx:112,286` | 2.39:1 | 4.5:1 | P0 |
| `--subtle-text` light на card/band | подписи «Пример данных» (`ConnectedRecords.tsx:78`, `MockVisitPrepaymentFlow.tsx:253`) | 2.54:1 | 4.5:1 | P0 |
| `--subtle-text` dark | `globals.css:71` (#6b7280) | 3.97 / 3.55 / 3.30 | 4.5:1 | P0 |
| CTA в dark: белый текст на `--brand-600` | `globals.css:62`; `landing-header.tsx:136`, `hero.tsx:96`, `pricing-page.tsx:125`, `niche-page.tsx:78`, `cta-card.tsx:59` | 3.58:1 | 4.5:1 | P0 (на `/install` уже 5.35 через `dark:text-background`) |
| `--success` на card | `globals.css:36` (#1b8a4a) | 4.39:1 | 4.5:1 | P2 (#188245 даёт ≥4.65) |
| Шрифт Inter | `globals.css:91`, `app/[locale]/layout.tsx` | не загружается | | P0 |
| Touch targets 28–36px | `language-switcher.tsx:118`, `MockCashDrawerSummary.tsx:93,105`, `hero-showcase.tsx:88`, `MockVisitPrepaymentFlow.tsx:148`, `InstallPhoneDemo.tsx:274`, `landing-footer.tsx:51,64,97` | 28–36 px | 44 px | P1/P2 |

## 3. Иерархия и арт-дирекшн
- Десктоп: hero группирует eyebrow, H1 56px, абзац, две кнопки, условия: оффер читается за 3 секунды.
- Мобильный (`components/homepage/hero.tsx:28-120`): H1, затем демо ~530px (`min-h-[29.5rem]`), поэтому `hero.body`, CTA и «21 день без карты» уходят за экран. Оторванный uppercase-eyebrow (`hero.tsx:80`, `mt-8`) читается как подзаголовок абзаца. На десктопе eyebrow визуально над H1 (`lg:row-start-2` против `lg:row-start-3` у H1), а в DOM после демо: порядок чтения расходится с визуальным (WCAG 1.3.2/2.4.3).
- Ритм: 12 секций, две тёмные сцены (`finance-overview.tsx:33`, `devices.tsx:46`) работают. Слабо: `connected-records.tsx:74-96` и `collaboration.tsx:46-70` — две карточки-мока друг под другом, обе с «Пример данных»; на нишах три подряд `bg-card-subtle` (`niche-page.tsx:130-182`); `NicheRouter` 8 карточек в колонку, нужно `sm:grid-cols-2 max-w-5xl`.
- Локали: `HeroDemo` (кнопка «Watch demo») только для `en` (`hero-showcase.tsx:121`); в остальных 8 локалях пустой угол и нет счётчика 2→1→0 (`MockInboxSettleDemo.tsx:267`).

## 4. Анимации, CLS, мобильный UX

### 4.1 Таблица emil-design-eng
| Before | After | Why |
| --- | --- | --- |
| CTA только `transition-colors`, без `:active` (`hero.tsx:96,104`, `landing-header.tsx:127,136`, `pricing-page.tsx:125`, `niche-page.tsx:78`, `cta-card.tsx:59`, `device-page.tsx:98,108,269,280`) | `transition-[background-color,transform] duration-150 ease-[cubic-bezier(0.23,1,0.32,1)] active:scale-[0.97] motion-reduce:transition-none motion-reduce:active:scale-100` | Нажатие должно подтверждаться за 100–160 мс; tap-highlight отключён (`globals.css:122`), отклика нет |
| `MockPaidButton.tsx:25`: `hover:-translate-y-px active:translate-y-0` | hover только в `@media (hover: hover) and (pointer: fine)`, плюс `active:scale-[0.97]` | На тач-экранах `translate-y-0` ничего не делает |
| `hero-showcase.tsx:108-118`: `hidden={!isActive}` плюс `animate x` | Все экраны в одной grid-ячейке, переход через `transform` | `hidden` даёт мгновенный `display:none` без exit; shorthand `x/y` в Framer Motion идёт через rAF на главном потоке |
| `reveal.tsx:26-33` оборачивает первый экран (`hero.tsx:30,41,80,86,92,112`) | Убрать `Reveal` с hero, ниже использовать CSS/`transform` | Не задерживать LCP гидрацией и не двигать SSR-контент |
| `@keyframes popover-in` (`globals.css:295-303`) | CSS transition с `opacity` и `scale(0.96)`, асимметричный exit | keyframes не прерываются и без exit |
| Шеврон без `transition-transform` (`SupportDisclosure.tsx:32`) и без `motion-reduce` (`InstallTrouble.tsx:34`, `NicheMenu.tsx:50`) | `transition-transform duration-180 ease-[cubic-bezier(0.23,1,0.32,1)] motion-reduce:transition-none` | Шеврон прыгает на 180°, reduced-motion игнорируется |
| Пилюля табов `duration-200 ease-out` (`MockVisitPrepaymentFlow.tsx:135`, `MockCashDrawerSummary.tsx:88`) | токен `--ease-out`, `duration-180` | Стандартный ease-out вялый на старте |
| `MockInboxSettleDemo.tsx:221,290`: `exit={{opacity:0}}` | `exit={{opacity:0, transform:"scale(0.97)"}}`, ease `[0.23,1,0.32,1]`, 0.18 с | Выход быстрее входа, чувство «закрыто» |
| 4 разные кривые (`[0.16,1,0.3,1]`, `[0.22,1,0.36,1]`, `[0.23,1,0.32,1]`, `[0.32,0.72,0,1]`) | `:root { --ease-out: cubic-bezier(0.23,1,0.32,1); --ease-drawer: cubic-bezier(0.32,0.72,0,1) }` | Единый характер движения |

### 4.2 Layout shift
| # | Тип | Где | Причина | Исправление |
|---|---|---|---|---|
| 1 | Load | `globals.css:91`, `app/[locale]/layout.tsx:62-77` | Inter не подключён, метрики системного шрифта отличаются на 4–7% | `next/font/google` (latin, cyrillic, `display:"swap"`) |
| 2 | Interaction | `hero-showcase.tsx:104-184` | `hidden` у вкладок; Calendar/Finance выше Inbox (`min-h-[29.5rem]`) | grid-стопка, неактивные `invisible pointer-events-none` (образец: `MockVisitPrepaymentFlow.tsx:157-170`) |
| 3 | Interaction | `MockCashDrawerSummary.tsx:118-179` | Условный рендер панелей разной высоты | та же grid-стопка |
| 4 | Numbers | `pricing-market.tsx:55` | нет `tabular-nums` у цены 42px | добавить класс |
| 5 | Interaction | `copy-email-line.tsx:68-73`, `copy-contact-field.tsx:43-45` | статус из `sr-only` в поток, сдвиг ~20px | зарезервировать `min-h-[18px]` |
| 6 | Hydration | `reveal.tsx:26` на hero | translateY при догрузке JS | не оборачивать hero |

### 4.3 Мобильный UX
1. iOS-зум: `language-switcher.tsx:78` `text-[13px]`; поставить `text-[16px] sm:text-[13px]` (P0).
2. В `app/[locale]/layout.tsx` нет `export const viewport`: без `viewportFit:"cover"` `env(safe-area-inset-*)` равен 0 (используется в `homepage.tsx:37`, `feature-navigator.tsx:101`). Добавить `viewportFit:"cover"` и `themeColor` для light `#f7f8fc` / dark `#0b0f17` (P0).
3. `100vh`/`60vh`: `min-h-screen` в `homepage.tsx:31`, `pricing-page.tsx:29`, `niche-page.tsx:35`, `install/page.tsx:81`, `legal-page.tsx:32` → `min-h-dvh`; `feature-navigator.tsx:162` `60vh` → `60dvh`.
4. Нет `touch-action: manipulation` и `user-select: none` на кнопках, табах, summary (`globals.css:120-131`).
5. Узкие экраны: шапка 320px в ru (`landing-header.tsx:66-147`, уменьшить padding до `px-3 min-[360px]:px-4`); бейджи `#how` с `truncate` (`setup.tsx:73,83`) резать нельзя; H1 ниш `text-[42px]` на 320px (`niche-page.tsx:66`) → `text-[28px] min-[360px]:text-[34px] sm:text-[48px]` + `hyphens-auto`.

## 5. Копирайтинг (границы product-marketing.md соблюдены)
- Hero и Pricing корректны, запрещённых слов нет.
- Меню `/install`: вопрос «Как открыть Perelai?» (`messages/{en,ru,de}/devices.json:7`), на десктопе только иконка (`landing-header.tsx:99`); заменить на предметное имя («На телефоне и ПК» / «Phone & computer»).
- `pilotBonus.offer` (`messages/*/devices.json:143`): 8 предложений одним абзацем; разбить на оффер + 3–4 пункта условий, все юридические факты сохранить.
- Мёртвые ключи `problem/inbox/booking/money` в `messages/en/home.json:103-136` (есть запрещённое «earn»).
- Ниши, CTA: `niche-page.tsx:72-81,217-226` — вместо «Создать рабочее пространство» ставить «Попробовать бесплатно» плюс «21 день без банковской карты» (сохранить `niche={page.niche}` в `CtaButton`). То же на `/install` (`messages/*/devices.json:14`).
- Дубль заголовка: `niche-page.tsx:91` берёт `pains[0].title` как H2, затем `pains.map` повторяет его как H3; нужен отдельный ключ заголовка секции.
- Блокер: `push` в FAQ `premium-colorist` (en/ru/de, строка 52) удалить.
- Ошибки RU/DE: `premium-colorist/ru.ts:35` «сгорает/списывается» → «списывается по мере проведения визитов»; `:72` «Не ведает» → «Не ведёт»; `:76` «восстановок» → переформулировать; `premium-colorist/de.ts:70` «ersetsetzen» → «ersetzen»; `hair-salon/ru.ts:52,71,85,111,118,128` калька Title Case и «против этого периода» → «за этот период».
- `hair-salon/en.ts:7` комментарий «NOT PUBLISHED, enabled:false», но `config/niche-pages.ts:107` `enabled:true` и `mock:"colorist-workspace"`: привести в соответствие.

## 6. План
**P0**
1. Контраст: `--subtle-text` light `#64748b` (4.56:1 на #f7f8fc, 4.76:1 на #fff), dark `#8b95a5`; CTA в dark (`--brand-600: #6d4aff` либо `dark:text-background` везде, как на `/install`).
2. Подключить Inter через `next/font`, `--font-sans: var(--font-inter), system-ui, sans-serif`.
3. `language-switcher.tsx:78` 16px; `export const viewport` с `viewportFit:"cover"` и `themeColor`.
4. Баги ниш: дубль H2/H3, push, опечатки/кальки RU/DE.

**P1**
1. Hero (`hero.tsx`): порядок DOM = eyebrow, H1, body, CTA + trialMicro, затем `HeroShowcase` (на десктопе справа через `lg:col-start-8 lg:row-span-full`).
2. grid-стопка в `HeroShowcase`/`MockCashDrawerSummary`, `min-h` у `CopyEmailLine`, `tabular-nums` у цены.
3. Единые CTA и триал на нишах и `/install`; адаптивный H1 ниш.
4. Заголовки `h3/h4` в моках → `p`; показывать `countBadge` в hero для не-en.

**P2**
1. Motion-токены, `active:scale`, `touch-action: manipulation`, `user-select: none`, убрать `Reveal` с hero, шевроны.
2. Touch-targets 44px, убрать лишнюю рамку (`MockVisitPrepaymentFlow.tsx:176`), `NicheRouter` в 2 колонки, `dvh`.
3. Разбить `pilotBonus.offer`; удалить мёртвые ключи; решить судьбу `niche-menu.tsx` (подключить или удалить).
