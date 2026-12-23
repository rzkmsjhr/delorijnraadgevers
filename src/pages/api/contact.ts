import { z } from 'astro/zod';
import { isMailConfigured, sendMail } from '../../lib/mail';
import { defineJsonEndpoint } from '../../lib/security/endpoint';
import { HttpError, json } from '../../lib/security/http';

export const prerender = false;

/** Values that end up in a mail header or on one line: no line breaks. */
const line = (max: number) => z.string().trim().max(max).regex(/^[^\r\n]*$/, 'must be a single line');

export const { POST, ALL } = defineJsonEndpoint({
  name: 'contact',
  rateLimit: { limit: 5, windowMs: 10 * 60_000 },
  turnstile: true,
  maxBytes: 32 * 1024,
  schema: z.object({
    name: line(120).min(1),
    email: z.email().max(200),
    phone: line(40),
    subject: line(80).min(1),
    message: z.string().trim().min(1).max(5000),
    website: z.string().max(200),
  }),
  async handler({ name, email, phone, subject, message, website }) {
    // Honeypot filled in: a bot. Answer as if it worked, so it has nothing to learn from.
    if (website) return json(200, { success: true });

    if (!isMailConfigured()) {
      console.error('[api:contact] Mail delivery is not configured. See docs/CONTACT_FORM.md.');
      throw new HttpError(503, 'The contact form cannot send messages right now.');
    }

    await sendMail({
      subject: `Vraag via de website: ${subject}`,
      text: [`Naam: ${name}`, `E-mail: ${email}`, `Telefoon: ${phone || 'niet ingevuld'}`, `Onderwerp: ${subject}`, '', message].join('\n'),
      replyTo: { name, address: email },
    });
    return json(200, { success: true });
  },
});
