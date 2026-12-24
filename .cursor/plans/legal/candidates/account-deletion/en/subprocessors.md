---
document: subprocessors
version: "[TBD: version at owner approval]"
effectiveDate: "[TBD: YYYY-MM-DD, production publication day in UTC]"
lastReviewedDate: "[TBD: YYYY-MM-DD]"
status: draft
sourceLocale: en
approvedBy: "[TBD: owner approval reference]"
---

# Perelai Subprocessor List

## About this list

{{LEGAL_PROVIDER_FULL_NAME}}, trading as {{TRADING_NAME}}, uses the providers below to process Customer
Personal Data on behalf of business customers under our [Data Processing Addendum](/legal/dpa). The
same providers also process data for which Perelai is controller, such as account emails, website
delivery and support correspondence, as described in our [Privacy Notice](/legal/privacy).

We handle general questions about Perelai as controller. If we troubleshoot a business's
Customer Personal Data on its instructions, the Data Processing Addendum applies to that work.

The Perelai operator, based in Ukraine, administers the Service and provides support remotely using
encrypted connections. The operator is Perelai itself, not a subprocessor.

## Subprocessors

| Provider | Function | Personal data | Location | Safeguards |
|---|---|---|---|---|
| Hetzner Online GmbH, Germany | hosting of the application and API, PostgreSQL database, Redis job queues and on-server database backups | all Customer Data stored in the database; technical data | Falkenstein, Germany (EU) | data processing agreement under Article 28 GDPR |
| Cloudflare, Inc., United States | network delivery, DNS, TLS and security protection for Perelai websites, app, API and booking pages; R2 object storage for uploaded files and off-site database backups | request and connection data and content passing through the network; uploaded files and attachments; database backup copies | global network; R2 file and backup buckets restricted to the EU | Cloudflare data processing addendum including the EU standard contractual clauses |
| Plus Five Five, Inc. (Resend), United States | delivery of transactional and booking emails and, where available, temporary storage and delivery of in-app support requests, delivery troubleshooting and abuse prevention | sender, recipient and reply addresses, message content, topic, request reference, optional support context, delivery events and API logs that can include the full request | United States (processing and storage) | [Resend data processing agreement](https://resend.com/legal/dpa) including the EU standard contractual clauses for applicable transfers |
| Zoho Mail — EU service (`zoho.eu`) | support mailbox for {{SUPPORT_EMAIL}}, including enquiries routed from the in-app support form; restricted operator mailbox for account deletion records, used to apply deletions again if a backup is restored | support correspondence, email attachments, addresses, topic, request reference, optional support context, mail logs and any Customer Data included in a message; for account deletion records, internal account and workspace identifiers, dates and status | EU mailbox hosting, with provider support and onward processing subject to the applicable Zoho terms | Zoho data processing agreement and applicable safeguards for any onward international transfers |

Resend normally keeps sent emails and logs for 30 days while our account is active. It uses
[subprocessors](https://resend.com/legal/subprocessors), including TypeSafe AI, Inc. in the
United States to check a sample of messages for spam and phishing. Section 12 of our
[Privacy Notice](/legal/privacy) explains retention, backups and the separate mailbox periods.

## Independent services

These organisations are not our subprocessors. They process data under their own terms and privacy
notices when you choose to use them.

| Organisation | Function | Role |
|---|---|---|
| Paddle (the Paddle entity shown at checkout) | price previews in the app, checkout, subscription billing, indirect tax, invoices and refunds for Perelai subscriptions | Merchant of Record and independent controller for the purchase |
| Google | Google sign-in and, if a workspace connects it, read-only Google Calendar import | independent controller for the user's Google account; source of imported calendar data |
| Browser push services (for example Google, Mozilla, Apple, Microsoft) | relaying encrypted Web Push notifications if a user enables them | operated by the user's browser vendor |

## Optional social messaging

If you contact us on Instagram or Threads, we use these channels for general enquiries. Please
leave out client records and send account-specific questions to {{SUPPORT_EMAIL}}. Meta explains
its processing in its [Privacy Policy](https://privacycenter.instagram.com/policy/) and the
[Threads Supplemental Privacy Policy](https://help.instagram.com/515230437301944).

## Changes

We give business customers at least 30 days' notice of an intended new or replacement subprocessor by
email to the workspace owner's account email and by updating this page, as described in section 6 of
the [Data Processing Addendum](/legal/dpa). No changes are currently announced.

## Contact

- Questions or a data protection objection: {{PRIVACY_EMAIL}}
- Legal notices: {{LEGAL_NOTICES_EMAIL}}

## Change history

| Effective date | Version | Change |
|---|---|---|
| [TBD: publication day] | [TBD: version] | Described the restricted Zoho Mail mailbox that keeps minimal records of account deletion requests. Added Paddle price previews in the app and the transfer of the payer's email address, billing country, any requested postal code and internal identifiers before checkout opens. No new provider. |
| 2026-12-19 | 2026-12-19.1 | Described how our existing email providers Resend and Zoho Mail handle in-app support requests where available, including US storage of messages and logs and EU mailbox hosting. Added information about optional enquiries on Instagram and Threads. |
| 2026-11-01 | 2026-11-01.2 | initial publication on 1 November 2026; Zoho Mail EU (`zoho.eu`) as the support mailbox hosting region; uploaded files stored in Cloudflare R2 (EU) rather than on Hetzner |
