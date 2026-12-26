# Что будет без согласия с новыми условиями: проект пункта

**ЧЕРНОВИК, не утверждён.** 2026-12-26. Юрист не читал. Действующие документы, `versions.json` и версии в коде не изменены.

Основа — редакция `2026-12-25.1`. Меняются только два раздела, поэтому здесь лежат они, а не целые документы:

| Документ | EN | UK | Что меняется |
|---|---|---|---|
| Terms §22 | [en](en/terms-22.md) | [uk](uk/terms-22.md) | Три новых абзаца после первого. Остальное дословно прежнее |
| Billing §6 | [en](en/billing-6.md) | [uk](uk/billing-6.md) | Дополнение в первом предложении и новый второй абзац |

## Когда выпускать

Отдельного выпуска ради пункта не делаем: это была бы ещё одна рассылка на всю базу. Пункт войдёт в ближайшее существенное
обновление документов. Решение владельца от 26.12.2026.

**Провайдер в пункте не назван.** Он подойдёт и для украинской оплаты. Но код сейчас умеет выключать продление только в Paddle:
для другого провайдера это придётся написать отдельно.

## Смысл

- В письме о существенном изменении сказано, что будет без согласия и с какой даты. Срок не меньше 30 дней.
- Если ни один уполномоченный владелец не принял условия, Perelai может выключить автопродление. Раньше названной даты — нет.
- Списание до этой даты проходит как обычно. Списание в этот день или на следующий ещё может пройти.
- Полный доступ сохраняется до конца оплаченного или бесплатного периода, потом ограниченный режим из §16.
- Для новой покупки нужно принять действующие условия.
- Включить продление снова может только плательщик.
- До согласия действует последняя принятая редакция, до конца оплаченного или бесплатного периода.
- Если более позднее списание всё же пройдёт, мы организуем возврат.
- Пункт работает только для изменений, объявленных **после** того, как владелец принял редакцию с этим пунктом.

## Сверка с действующими текстами

| Раздел | Что там | Итог |
|---|---|---|
| Terms §13.4, Billing §6 | Подписка продлевается до отмены | В §22 названо исключением. В Billing §6 дополнено первое предложение |
| Terms §16 | Обычный ограниченный режим; в нём можно купить подписку | Режим тот же. §22 добавляет условие: сначала принять действующие Terms |
| Terms §17.5 | Прекращение сервиса нами: 30 дней и возврат предоплаты | §22 прямо говорит, что это не прекращение. Оплаченный период клиент получает целиком |
| Terms §22 | Несогласный может отменить подписку до даты | Не меняется |
| Terms §25 | Письмо не считается полученным при ошибке доставки | Код не ограничивает, пока доставка не подтверждена. Между письмом и датой не меньше 35 дней, вопрос 1 |
| Billing §3 | После пробного периода можно купить план | §22 добавляет то же условие. Пробный период не сокращается |
| Billing §10 | Возвраты за покупки через Paddle выполняет Paddle | «Организуем возврат» этому не противоречит |
| Billing §7 | Отмена сохраняет доступ до конца периода; сами продление не включаем; пишем владельцам и плательщику | Совпадает |

## Строка для списка изменений

Войдёт в письмо о выпуске с этим пунктом. Каждая короче 500 знаков, без разметки, как требует `legal-releases.ts`.

**English**

If a later material change needs acceptance and no owner accepts it before the date in our email, at least 30 days ahead, we may turn off automatic renewal. Full access stays until the end of the paid period or the free access, then the workspace opens for viewing only. An owner has to accept the current terms before a new purchase. Only the payer can turn renewal back on.

**Українська**

Якщо наступна істотна зміна потребуватиме згоди й жоден власник не прийме її до дати з нашого листа, щонайменше за 30 днів, ми зможемо вимкнути автопродовження. Повний доступ збережеться до кінця оплаченого періоду або безкоштовного доступу, потім простір відкриється лише для перегляду. Перед новою покупкою власник має прийняти чинні умови. Увімкнути продовження знову зможе лише платник.

**Русский**

Если следующее существенное изменение потребует согласия и ни один владелец не примет его до даты из нашего письма, не меньше чем за 30 дней, мы сможем выключить автопродление. Полный доступ сохранится до конца оплаченного периода или бесплатного доступа, затем пространство откроется только для просмотра. Перед новой покупкой владелец должен принять действующие условия. Включить продление снова сможет только плательщик.

**Polski**

Jeśli kolejna istotna zmiana będzie wymagać zgody i żaden właściciel nie zaakceptuje jej przed datą z naszego e-maila, wysłanego co najmniej 30 dni wcześniej, możemy wyłączyć automatyczne odnawianie. Pełny dostęp potrwa do końca opłaconego okresu lub bezpłatnego dostępu, potem przestrzeń będzie tylko do podglądu. Przed nowym zakupem właściciel musi zaakceptować aktualne warunki. Odnawianie może ponownie włączyć tylko płatnik.

**Deutsch**

Wenn eine spätere wesentliche Änderung Zustimmung braucht und kein Inhaber ihr vor dem Datum in unserer E-Mail zustimmt, die mindestens 30 Tage vorher kommt, können wir die automatische Verlängerung ausschalten. Der volle Zugang bleibt bis zum Ende des bezahlten Zeitraums oder kostenlosen Zugangs, danach ist nur Ansehen möglich. Vor einem neuen Kauf muss ein Inhaber den geltenden Bedingungen zustimmen. Nur der Zahler kann die Verlängerung wieder einschalten.

**Español**

Si un cambio importante posterior requiere aceptación y ningún propietario lo acepta antes de la fecha de nuestro correo, enviado al menos 30 días antes, podremos desactivar la renovación automática. El acceso completo sigue hasta el final del periodo pagado o del acceso gratuito; después el espacio se abre solo para consulta. Antes de una nueva compra, un propietario debe aceptar las condiciones vigentes. Solo quien paga puede volver a activar la renovación.

**Français**

Si une future modification importante doit être acceptée et qu’aucun propriétaire ne l’accepte avant la date de notre e-mail, envoyé au moins 30 jours avant, nous pourrons désactiver le renouvellement automatique. L’accès complet reste jusqu’à la fin de la période payée ou de l’accès gratuit, puis l’espace passe en consultation seule. Avant un nouvel achat, un propriétaire doit accepter les conditions en vigueur. Seul le payeur peut réactiver le renouvellement.

**Português**

Se uma mudança importante futura exigir aceite e nenhum proprietário aceitar antes da data do nosso e-mail, enviado com pelo menos 30 dias de antecedência, poderemos desativar a renovação automática. O acesso completo continua até o fim do período pago ou do acesso gratuito; depois o espaço abre só para consulta. Antes de uma nova compra, um proprietário precisa aceitar os termos vigentes. Só o pagador pode reativar a renovação.

**Türkçe**

Sonraki önemli bir değişiklik onay gerektirir ve en az 30 gün önce gönderdiğimiz e-postadaki tarihten önce hiçbir sahip kabul etmezse otomatik yenilemeyi kapatabiliriz. Tam erişim, ödenmiş dönemin veya ücretsiz erişimin sonuna kadar sürer; ardından çalışma alanı yalnızca görüntülemeye açılır. Yeni bir satın alma için önce bir sahibin geçerli koşulları kabul etmesi gerekir. Yenilemeyi yalnızca ödeyen kişi yeniden açabilir.

## Вопросы юристу

1. **Срок.** Письмо называет день не раньше чем через 35 дней. По Terms §25 оно получено на следующий рабочий день, поэтому даже с длинными выходными остаётся не меньше 30 дней. Достаточно ли этого?
2. **Какая редакция действует, пока новую не приняли.** В §22 вписано: последняя принятая, до конца оплаченного или бесплатного периода, кроме изменений по требованию закона. Верно ли это и какая редакция действует потом, в ограниченном режиме? Письма и приложение сейчас говорят «Новая редакция действует для вас с {дата}». После ответа эти слова надо согласовать с пунктом.
3. **Один владелец.** Наша позиция: согласия одного уполномоченного владельца достаточно, он представляет бизнес. Верно ли это?
4. **Плательщик, который не владелец,** может не принимать Terms. Наша позиция: продление выключать можно, иначе он платит за пространство, которое откроется только для просмотра. Письмо он получает заранее. Верно ли это?
5. **Часовые пояса.** Мы ничего не ограничиваем, пока названный день не наступит везде (12:00 UTC). Наша позиция: это запас в пользу клиента, в Terms его не описываем. Согласны ли вы?
6. **Terms §17.5.** Наша позиция: это не прекращение договора, клиент полностью использует оплаченный период, поэтому возврата за неиспользованное время нет. Верно ли это?
7. **Возврат.** В письме и Billing §6 сказано: если более позднее списание всё же пройдёт, мы организуем возврат. В Billing §7 обещание осторожнее, «причитающийся возврат». Оставить ли здесь твёрдое обещание?
8. **Бесплатный доступ без даты окончания** мы не ограничиваем: пункт говорит о конце доступа, а его нет. Верно ли это?
9. **Местные правила.** Есть ли в US, CA, AU и UA правила об автопродлении или потребителях, которые требуют другого срока или формы предупреждения?

## Что сделать после утверждения

1. Когда готовится ближайшее существенное обновление, перенести разделы в `content/legal/{en,uk}/terms.md` и `billing.md`, поднять версии и выполнить `pnpm legal:manifest --write`.
2. По ответу на вопрос 2 согласовать слова «Новая редакция действует для вас с {дата}» в письмах и приложении.
3. В `beauty-finance` добавить выпуск в `legal-releases.ts` с меткой `REACCEPT` и строкой из этого файла.
4. Там же записать новую версию Terms в `LEGAL_RESTRICTIONS.clauseInTerms`. Сам этот выпуск никого не ограничит: правило начнёт
   действовать со следующего изменения и только для тех, кто принял эту версию.
