# Помощь мастерам по почте

Рабочая памятка к [планам 07–12](https://github.com/Valillich/beauty-finance/tree/main/docs/perelai-ux-plan). Этап A, 18 декабря 2026 года. Тексты ниже — заготовки для личного ответа и поста после выпуска. Публикаций и рассылок нет.

## До первой переписки

1. Сверить адрес на главной в [«Как начать»](../components/homepage/setup.tsx), под тарифами, на `/install#help` и в приложении. По умолчанию это `support@perelai.app`. Проверить фактическое значение `NEXT_PUBLIC_LEGAL_SUPPORT_EMAIL` на сайте и адрес ответа в Zoho. Если значения расходятся, исправить конфигурацию до приглашений.
2. На тестовых данных с двух разных адресов отправить письма с одинаковой темой. Убедиться, что обычный ответ из Zoho доходит каждому отправителю и сохраняет отдельную цепочку. На телефоне без почтового клиента проверить копирование и ручное выделение адреса. До этой проверки считать подтверждённым только открытие черновика.
3. В ящике поддержки использовать одну метку состояния на цепочку. **Новое** → **Отвечаю я** → **Жду мастера** или **Проверяю** → **Закрыто**. Если обещан ответ, сразу поставить напоминание на конкретную дату. Повторное письмо по теме возвращает цепочку в «Отвечаю я». Утром сверять обещания на сегодня и просроченные. Вечером убедиться, что у каждого обещания есть дата.
4. Сначала разбирать риски для данных, денег и доступа. Для действий с аккаунтом использовать штатную проверку полномочий. Не запрашивать пароли, коды, сведения карты, базу клиентов или полный снимок экрана. Особые случаи ведутся по [плану 10, разделу 5](https://github.com/Valillich/beauty-finance/blob/main/docs/perelai-ux-plan/10-support-legal.md). Публичный ориентир ответа остаётся в [разделе 18 условий](../content/legal/en/terms.md).

## Посты для первого сегмента в США

Использовать после проверки контакта на опубликованном сайте. До этапа B направлять к почте. Если вопрос уже появился в комментарии, дать общий пример, не запрашивая данные аккаунта или клиента.

**О прайсе**

> Is toner included in your balayage price, or do you charge for it separately? If balayage is $250 and toner is an optional $45, you can keep the base price at $250 and add toner only when you use it.
>
> Want help setting up one service? Open [How to get help](https://perelai.com/#how) under “How to get started” and email a link to your public price list. You can get help during your free trial. Please leave out client details.

**Об авансе**

> A client has already paid you $50 toward a $250 appointment. In Perelai, record that $50 once on the visit. You’ll see $200 left to collect.
>
> Need help with your own example? [SOLO and STUDIO](https://perelai.com/pricing) both include personal email support. Open “How to ask a question” below the plans.

## Ответить в той же цепочке

Выбрать один подходящий пример, подставить согласованные цифры, подписаться своим именем. Если неизвестно, входит ли тонирование в цену, сначала уточнить это. Путь в справке указывать только для подходящего профиля. Ролик упоминать при наличии проверенной версии на языке мастера.

**Прайс**

> If you charge for toner separately, keep Balayage at $250. In Services & Expenses, open Extras and tap +. Enter Toner and $45. Add the time it takes, for example 30 minutes. Tap All Primary, choose Balayage, tap outside the menu and save.
>
> Open Primary. Do you see Toner under Balayage with the base price still at $250? If toner is already included in the $250, skip the extra charge.

**Полученный аванс**

> For a future, one-time appointment, choose the date, tap + and expand the form. Check the client and the $250 service. Scroll down and tap “Save and record deposit”. Enter the $50 you already received, check the payment method, account and date, then tap “Record”.
>
> Do you see a $50 deposit and a $200 balance due? If you’ve only requested the deposit, wait until the money arrives. If the visit is already saved, open it and check for an existing deposit before recording anything.

**Если сумма не сходится**

> Please don’t enter the deposit again. What amounts do you see for the visit, the deposit and the balance due? Just the three numbers are enough. Please leave out client details.

**Проверка результата**. Если мастер согласился, через один-два рабочих дня один раз спросить в этой же цепочке “Were you able to save the visit? If you got stuck, which step was it?” После подтверждённого успеха повторно не писать. Молчание означает, что результат неизвестен. Не добавлять адрес в маркетинговую базу.

## Лист наблюдения без личных данных

Для пяти согласившихся мастеров чередовать стартовые страницы и порядок двух задач. Не указывать, где находится помощь. Дать только цель и вымышленные суммы. Заполнять в рабочей ведомости вне Git, не сохранять адреса, тексты писем и содержимое аккаунтов. Использовать «да», «нет», «не требовалось» и «не проверено».

| Попытка | Старт | Первая задача | Нашёл контакт, понял SOLO и пробный период | Открыл почту, смог отправить, письмо дошло, ответ получен | Заметил ролик, посмотрел, завершил без подсказки | Верно назвал остаток, привязал Toner, повторил позже |
|---|---|---|---|---|---|---|
| 1 | Главная | Аванс | | | | |
| 2 | Цены | Toner | | | | |
| 3 | Главная | Toner | | | | |
| 4 | Цены | Аванс | | | | |
| 5 | Настройка каталога | Аванс | | | | |

Для каждого ролика записывать наблюдение отдельно. Включить в пять проверок встроенный браузер соцсети, ненастроенную почту и отправителя с адресом, отличным от логина. Считать нажатия, отправленные письма и поступившие обращения раздельно. Не сопоставлять анонимные события с перепиской по времени или IP.

Еженедельно сводить количество обращений по темам и каналам, время до первого полезного ответа, минуты работы с повторами, просроченные обещания, успешные первые и повторные записи, обходные решения и неизвестные исходы. Если меньше четырёх из пяти мастеров нашли контакт и поняли условия, проверить место и формулировки. Если три разных мастера застряли на одном шаге, разобрать экран. К [плану демо на сайте](support-video-demo-plan.md) вернуться после основного пилота.
