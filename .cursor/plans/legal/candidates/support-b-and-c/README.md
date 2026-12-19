# B_AND_C: Instagram/Threads и форма поддержки

**Статус: ОДОБРЕНО владельцем 2026-12-19 UTC**, `owner-support-channels-20261219`, дата действия
`2026-12-19`. Тексты перенесены в `content/legal/en/`, пакет покупки и архив в `beauty-finance`
обновлены в рабочих копиях. Публикация и выкат — отдельное решение. Если выкат сдвинется на другую дату UTC,
редакцию нужно перевыпустить с новой датой.

| Документ | Версия | SHA-256 |
|---|---|---|
| Privacy | `2026-12-19.1` | `c68f2ae1e3fb04604ad471e49eaa1d84c69b32587ddf6ea11568a2ae12994a81` |
| Subprocessors | `2026-12-19.1` | `27d0c50ab9db32fcb1ad02e8cf4ae2ee4a0f555acb07f2fe05799c56246e31c1` |

Файлы `en/` и шаблон патча здесь — исходный черновик, сохранён для истории. Действуют только
файлы в `content/legal/`.

- `en/privacy.md`, `en/subprocessors.md` — полные тексты будущей редакции на основе Privacy
  `2026-11-24.1` и Subprocessors `2026-11-01.2`. Terms §18 и остальные документы не меняются.
- `beauty-finance-sync.patch.template` — синхронизация пакета покупки, архива писем, тестов и
  `.env.example` относительно `beauty-finance@29ca4f9f`. Вместо дат, хеша и одобрения стоят метки.
- [Оценка передачи из Украины и 30 дней хранения](resend-ua-review.md) — предлагаемое основание,
  альтернативы, риски, уведомления и проверки до первой реальной отправки.

Версию, даты, `status: approved` и `approvedBy` ставят только по явному решению владельца об
окончательном тексте ([01, §10](../../01_legal_facts_env_contract.md)). Просьба подготовить или
внести правки таким решением не является.

## Принятые решения

- **2026-12-18 UTC, владелец:** допустить хранение текста обращений из формы у Resend в США 30 дней.
  Запрет на текст обращений в логах самого Perelai сохраняется. Это решение о способе обработки,
  а не одобрение текста документов или даты выпуска.
- **2026-12-18 UTC, со слов владельца** — активных пользователей сейчас нет. Это не подтверждает
  отсутствие внешних неактивных аккаунтов, пробных периодов или действующих договоров на дату выпуска.

- **2026-12-19 UTC, со слов владельца:** Resend на тарифе Free; внешних аккаунтов в production нет;
  Zoho Mail на тарифе Free, Junk cleanup interval 30 дней. Перепроверить аккаунты в день выпуска.
- **2026-12-19 UTC, скриншоты настроек Resend и Zoho EU (см. таблицу ниже):**
  - **Resend:** тариф `Free`, `Domains: 1/3`, `Inboxes: 0/3`, ровно 1 API-ключ (`perelaiBeta`) с правом `Sending access` (без `Full access`), MFA на профиле владельца `Enabled`, `Enable tracking metrics` на домене не настроено (Open Tracking и Click Tracking выключены), `TLS: Opportunistic`.
  - **Zoho EU (`zoho.eu`):** в `accounts.zoho.eu` включена MFA (`OTP Authenticator`) на админ-аккаунте; в `Zoho Mail Users` ровно 2 внутренних ящика организации (`admin@perelai.app` [+1 алиас, Super Admin] и отдельный пользователь `support@perelai.app`, последний вход 5 мес. назад) без сторонних пользователей.

- **2026-12-19 UTC, владелец:** одобрил тексты Privacy и Subprocessors с датой `2026-12-19` и опору на
  ч. 3 ст. 29 с дополнительными гарантиями без заключения юриста.
- **2026-12-19 UTC, скриншоты Zoho (`admin@perelai.app` и `support@perelai.app`):** подтверждены `Plan: Mail Free`, дата-центр в Европе (`Your account is in the Europe data center.`), `Junk cleanup interval: 30` дней, включённая MFA (`OTP Authenticator`) на **обоих** логинах (`admin@perelai.app` и `support@perelai.app`), а также `App Passwords` = 0 и `Connected Apps` = 0 на **обоих** логинах.

### Скриншоты настроек — 2026-12-19 UTC

Файлы проверены локально; зафиксированы отображённые настройки и SHA-256 исходных файлов (без публикации секретов).

| Источник | Что подтверждает снимок | SHA-256 |
|---|---|---|
| `media_1797659785780_6dc4c2c9.png` | Resend `Team` (квоты): `Free`, `AI credits: 0/5`, `Automations: 0/10,000`, `Domains: 1/3`, `Inboxes: 0/3`, `Rate limit: 10 req/s` *(сам список участников команды на этом экране не отображён)* | `d00121b42ceb3a0e6c4b7458a9eebacdd4a9f31cc0b4711a06a90604ce7c3ce1` |
| `media_1797659832652_f40ab7fd.png` | Resend `API keys`: `1 of 1 key` (`perelaiBeta`), право `Sending access` (нет ключей с `Full access`) | `02d669df667622220cd77ee40d8a40da7b3377d08734ab0ab21d8ae3affe7f94` |
| `media_1797659989031_4c54cd50.png` | Resend `Profile → Authentication`: `Multi-factor authentication (MFA): Enabled` | `14f283cc22946be7a531f900f2a38a0b75819345f8b70d862e25750be451600c` |
| `media_1797660056660_9ace9245.png` | Resend домен `Configuration`: `Enable tracking metrics` не настроено (кнопка `Configure`, Open/Click Tracking выключены), `Resend Forge` не активирован, `TLS: Opportunistic` | `126921e7751ef8659709c2b1936b7e159ea0b60621cbecca1aae04ec0d30f5c1` |
| `media_1797660261508_15a9fa14.jpg` | `accounts.zoho.eu/home#multiTFA/modes`: регион `.eu`, `MFA Modes` включено (`OTP Authenticator` / `Authenticator app`) на текущем аккаунте (`admin@perelai.app`) | `d2e598301cf185e71fb58ee4e9d34e3ed93b240ef8691b72ae340d1747530285` |
| `media_1797660320527_d6c256d4.jpg` | Zoho Mail Admin `Users`: 2 внутренних пользователя (`admin@perelai.app` [+1 алиас, Super Admin] и отдельный пользователь `support@perelai.app`, вход 5 мес. назад), внешних пользователей и `eDiscovery` в меню нет | `d2e84f6d41944b488d2ceab22a57c795bf545494fcb50d403521947409441e5c` |
| `media_1797662511750_106bf355.jpg` | `accounts.zoho.eu` (`admin@perelai.app`) `Security → App Passwords / Device Sign-ins`: `Application-Specific Passwords` пусто (кнопка `Generate New Password`), `Device Sign-ins`: `Mac` | `1acfe6f160d49512aa57001699e1ff0833cebffde8383161cfb0510379082dc6` |
| `media_1797662550512_34a5eeb3.jpg` | `accounts.zoho.eu` (`admin@perelai.app`) `Sessions → Connected Apps / App Sign-Ins`: `There are no apps connected to this account`; `App Sign-Ins`: `Zoho Mail (iPhone)` | `8d9da24ad90135771058a1530b9e5d5d296c0ef42645c2a14688857c00b738b9` |
| `media_1797663076734_2642122b.jpg` | Zoho Mail Admin `Dashboard`: `Perelai`, Super Admin `admin@perelai.app`, `Plan: Mail Free`, `DOMAINS: 1`, `ORGANIZATION USERS: 2`, `GROUPS: 0` | `31db07b935b4408da4c32d4e0e87ae7b33f190600812e9e64c27b9d6a9efbd8d` |
| `media_1797664379117_ca53020a.jpg` | Zoho Mail Admin `Users → Support Perelai (support@perelai.app) → Security → TFA`: `Two-factor Authentication` включена | `40fe66188562af0ee1c35091f027c8ab80da3438b4e4a99842e27b1217cbfc5e` |
| `media_1797664669539_33783c88.jpg` | Письмо от `noreply@zohoaccounts.eu` на `support@perelai.app`: подтверждение включения MFA (`OTP Authenticator`) | `288ed2e6880127b6f965bbb1e284e545749288ffd0e2c81b7bc87d9116bc3709` |
| `media_1797664781054_7c263318.jpg` | Zoho Mail (`support@perelai.app`) `Settings → System`: `Junk cleanup interval = 30` дней (5–180 дней) | `95abd59913b8bd3e70be8ac4f0c8b0d70f7aa74d6ecc7c81ec1a219c77c11258` |
| `media_1797664808877_4ad2e203.jpg` | Zoho Accounts (`support@perelai.app`, `Your account is in the Europe data center.`) `Multi-Factor Authentication`: `OTP Authenticator` активен | `d5ddb54be5ee0269f682c4b571e273f9ed138ff6042ed63d0af45b2fdd7810f3` |
| `media_1797664826742_515f092c.jpg` | Zoho Accounts (`support@perelai.app`, Europe data center) `Security → App Passwords`: `Application-Specific Passwords` пусто (`Generate New Password`) | `d9a08ab95314aa73ce19537d14ae47d5e0eaa8d1bcdcccc912850d8367391129` |
| `media_1797664845456_ccc4d76a.jpg` | Zoho Accounts (`support@perelai.app`, Europe data center) `Sessions → Connected Apps`: `There are no apps connected to this account` | `afe8ac29ae037c0aabc65c099d45f08949a18521dd1070e2a09733455026ca3e` |

## Рекомендация по форме

Оставить маршрут через исходящий Emails API Resend для обычных вопросов. До согласования и выпуска
использовать только вымышленные данные. Не включать Resend Inboxes. В §11 предложена ч. 3 ст. 29
Закона Украины № 2297-VI. Проверить её применение и обоснование срока по [оценке](resend-ua-review.md).
Не ставить галочку согласия со всей Privacy. При ином основании передачи пересмотреть текст и форму.

Предлагаемый текст перед отправкой

> Ответим на m•••@example.com. Resend в США обычно хранит вопрос, адрес и журнал запроса 30 дней.
> Письмо поступит в Zoho Mail в ЕС. Не указывайте данные клиентов, сведения о здоровье, пароли,
> коды и данные карт.

До отправки показать точные поля, прямую почту, ссылку на Privacy и условия ответа. В пояснении
назвать оператора, цель, получателей, возможное содержание полного запроса в журнале, отдельные
сроки хранения и права. Проверить доступность на девяти языках, в том числе на украинском.

Краткий вариант для украинского интерфейса

> Відповімо на m•••@example.com. Resend зазвичай зберігає запитання, адресу та журнал запиту
> у США протягом 30 днів. Лист надійде до Zoho Mail у ЄС. Не вказуйте дані клієнтів,
> відомості про здоров’я, паролі, коди й дані платіжних карток.

Украинское пояснение «Як ми обробляємо запитання» до нажатия кнопки

> ФОП Іллічов Валерій Валерійович (Perelai) використовує ці дані, щоб відповісти вам
> і перевірити доставку. Через Resend (Plus Five Five, Inc., США) ми передаємо запитання,
> тему, випадковий номер звернення, підтверджену адресу електронної пошти й додаткові
> відомості, які ви обрали, до скриньки підтримки Zoho Mail у ЄС. Журнал Resend може
> містити весь запит, навіть якщо лист не доставлено. Для резервних копій діє окремий
> 7-денний строк. У скриньці підтримки ми зберігаємо листування до 24 місяців від останнього
> повідомлення, довше лише на час розгляду відкритого питання або претензії.
> [Строки зберігання й ваші права](https://perelai.com/uk/legal/privacy). Можна написати
> напряму на support@perelai.app.

## Проверки и что осталось до выката

| Вопрос | Что стоит в черновике | Источник, проверен 2026-12-18 UTC |
|---|---|---|
| Тариф Resend, договор, доступ, удаление и обработчики | 30 дней для сообщений и журналов активного аккаунта, отдельный срок бэкапов 7 дней, при прекращении сервиса до 90 дней для остаточных данных | [Журналы API](https://resend.com/docs/dashboard/logs/introduction), [хранение и проверка на спам](https://resend.com/security/gdpr/), [DPA](https://resend.com/legal/dpa). **Тариф подтверждён: Free.** При его смене сверить сроки. На Free общий лимит 100 писем в день на все письма Perelai, учесть в форме |
| Настройки ящика Zoho | Корзина до 180 дней, восстановление 30 дней, бэкапы 3 месяца, журналы 6 месяцев | [Удаление](https://www.zoho.com/mail/help/data-deletion-policy.html), [журналы](https://www.zoho.com/mail/help/adminconsole/rates-and-limits.html). **Подтверждено скриншотом `support@perelai.app`: `Junk cleanup interval = 30` дней**, `Europe data center`, укладывается в текст |
| Выключены ли eDiscovery и Email Backup в Zoho | Черновик предполагает отсутствие дополнительных архивов | [eDiscovery](https://www.zoho.com/mail/help/adminconsole/ediscovery-setup.html) использует настраиваемый срок, по умолчанию 365 дней. **Закрыто для тарифа Free (`Plan: Mail Free` на скриншоте):** функция [есть только в Mail Premium и Workplace Professional](https://www.zoho.com/mail/help/adminconsole/subscription.html), Email Backup работает внутри неё. При смене тарифа проверить снова. Ручная выгрузка Export Mail Account хранится 30 дней |
| Доступ к Resend и Zoho только у оператора | Так сказано в Privacy §11 | **Подтверждено скриншотами 2026-12-19 UTC:** в Resend 1 API-ключ (`Sending access`), MFA `Enabled`, Open/Click Tracking выключены (`Inboxes: 0/3`); в Zoho EU (`Plan: Mail Free`, `ORGANIZATION USERS: 2`, `Europe data center`) на **обоих** внутренних логинах (`admin@perelai.app` и `support@perelai.app`) включена MFA (`OTP Authenticator`), `App Passwords` = 0 и `Connected Apps` = 0. *Мелкая сверка:* при случае глянуть таблицу участников `Team` в Resend (что там только владелец) |
| Роль Meta для наших аккаунтов | Канал описан отдельно, юридическая роль заранее не присвоена | Проверить условия и интеграции обоих аккаунтов, доступ и фактических получателей. При необходимости уточнить документы и уведомления |
| Выполним ли срок 24 месяца в DM | Отсчёт от последнего сообщения в каждой переписке | Проверить удаление в Instagram и Threads |
| Основания и соразмерность | §11 опирается на ч. 3 ст. 29 и дополнительные гарантии; §§6 и 12 различают цель и срок | **Владелец принял** [рабочую оценку](resend-ua-review.md) 2026-12-19 UTC, юрист её не проверял. Разъяснений регулятора для SaaS не найдено |
| Существенность и уведомление | Предлагается считать новый путь текста существенным для затронутых держателей аккаунтов | **На 2026-12-19 UTC подтверждено владельцем: 0 внешних аккаунтов в production БД.** Перепроверить непосредственно в день публикации; при наличии получателей уведомить заранее по Privacy §19. Отдельно оценить добавление или замену субпроцессора по DPA §6 |

## Выпуск после одобрения

1. Подтвердить все строки таблицы выше, закрыть все `[TBD`, перенести два файла в `content/legal/en/`, проставить утверждённые значения.
   Дата действия равна дню публикации по UTC.
2. `pnpm legal:manifest --write`, затем `pnpm legal:manifest`. Измениться должны только `privacy`
   и `subprocessors`.
3. В шаблоне заменить `<DATE>`, `<DATE_UNDERSCORED>`, `<DAY_BEFORE>`, `<PRIVACY_SHA256>`,
   `<OWNER_APPROVAL_REF>` и `<RELEASE_REVIEW_REF>` (ссылка на закрытую запись проверок).
   Проверить через `git apply --check`, затем применить в `beauty-finance`. В
   `purchase-package-release-review.md` записать фактические решения без личных данных.
4. Создать `libs/server/notifications/src/lib/legal-archive/<version>.en.privacy.ts` из точного
   рендера `loadLegalDocument("privacy")` и добавить файл в Git: `git commit -a` его не возьмёт.
5. Прогнать проверки и выкатывать в порядке
   [плана 10, §4](https://github.com/Valillich/beauty-finance/blob/main/docs/perelai-ux-plan/10-support-legal.md).
