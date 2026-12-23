# Contact Form

The form is part of the `contact` section, which is on the homepage and at the end of most pages.

| Part | File |
|---|---|
| Form | `src/components/sections/ContactSection.astro` |
| Validation, sending, messages | `src/scripts/contact-form.ts` |
| Endpoint `POST /api/contact` | `src/pages/api/contact.ts` |
| Sending mail | `src/lib/mail.ts` |

A message goes to `CONTACT_TO_EMAIL` (default `raadgevers@delorijn.nl`). The visitor's address is set as reply-to, so answering works from Outlook. Nothing is stored on the server.

When sending fails, the visitor sees the phone number and a link that opens an e-mail with their text already in it.

## Connect Microsoft 365

De Lorijn's mail already runs on Microsoft 365, so the site sends through that instead of an extra supplier. An administrator of the tenant does this once:

1. In [Microsoft Entra](https://entra.microsoft.com), go to **App registrations** and register an app, for example "Website contactformulier".
2. Under **API permissions**, add **Microsoft Graph > Application permissions > Mail.Send** and grant admin consent.
3. Limit the app to one mailbox. `Mail.Send` allows sending as every mailbox until you do. Use [RBAC for Applications in Exchange Online](https://learn.microsoft.com/en-us/exchange/permissions-exo/application-rbac).
4. Under **Certificates & secrets**, create a client secret and note when it expires. The form stops sending on that date.
5. Give these to the site. On Cloudflare they go in as secrets (`docs/DEPLOY_CLOUDFLARE.md`, step 3):

| Variable | Value |
|---|---|
| `MS_TENANT_ID` | Directory (tenant) ID |
| `MS_CLIENT_ID` | Application (client) ID |
| `MS_CLIENT_SECRET` | The secret's value |
| `CONTACT_FROM_EMAIL` | The mailbox that sends |
| `CONTACT_TO_EMAIL` | The mailbox that receives (optional) |

6. Send a test message from the live form and reply to it.

## Spam

The endpoint allows 5 messages per 10 minutes per visitor and has a hidden field that catches simple bots. If spam still gets through, turn on Cloudflare Turnstile (`docs/SECURITY.md`) and add it to the privacy statement.
