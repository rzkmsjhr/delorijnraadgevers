/**
 * Sends mail from the company mailbox through Microsoft Graph. The office already runs
 * on Microsoft 365, so contact requests don't pass through an extra supplier.
 * Setup: docs/CONTACT_FORM.md.
 */
import { CONTACT_FROM_EMAIL, CONTACT_TO_EMAIL, MS_CLIENT_ID, MS_CLIENT_SECRET, MS_TENANT_ID } from 'astro:env/server';

export function isMailConfigured(): boolean {
  return !!(MS_TENANT_ID && MS_CLIENT_ID && MS_CLIENT_SECRET && CONTACT_FROM_EMAIL);
}

async function accessToken(): Promise<string> {
  const response = await fetch(`https://login.microsoftonline.com/${encodeURIComponent(MS_TENANT_ID!)}/oauth2/v2.0/token`, {
    method: 'POST',
    body: new URLSearchParams({
      client_id: MS_CLIENT_ID!,
      client_secret: MS_CLIENT_SECRET!,
      scope: 'https://graph.microsoft.com/.default',
      grant_type: 'client_credentials',
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Microsoft sign-in failed with status ${response.status}`);
  return ((await response.json()) as { access_token: string }).access_token;
}

export async function sendMail(mail: { subject: string; text: string; replyTo: { name: string; address: string } }): Promise<void> {
  const response = await fetch(`https://graph.microsoft.com/v1.0/users/${encodeURIComponent(CONTACT_FROM_EMAIL!)}/sendMail`, {
    method: 'POST',
    headers: { Authorization: `Bearer ${await accessToken()}`, 'Content-Type': 'application/json' },
    body: JSON.stringify({
      message: {
        subject: mail.subject,
        body: { contentType: 'Text', content: mail.text },
        toRecipients: [{ emailAddress: { address: CONTACT_TO_EMAIL } }],
        replyTo: [{ emailAddress: mail.replyTo }],
      },
    }),
    signal: AbortSignal.timeout(10_000),
  });
  if (!response.ok) throw new Error(`Microsoft Graph sendMail failed with status ${response.status}`);
}
