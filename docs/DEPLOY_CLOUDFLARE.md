# Deploy to Cloudflare

The site runs on Cloudflare Workers. Pages and photos are built in advance and served as files. A small Worker handles the contact form, the 404 page and anything else that needs a server. (Cloudflare Pages is no longer supported by Astro's Cloudflare adapter.)

| | Test | Live |
|---|---|---|
| `SITE_ENV` | `staging` | `production` |
| `SITE_URL` | `https://delorijnraadgevers-test.<account>.workers.dev` | `https://delorijnraadgevers.nl` |
| Worker | `delorijnraadgevers-test` | `delorijnraadgevers` |
| Search engines | blocked | allowed |
| Mail settings | optional | required, the deploy stops without them |

`ENABLE_AI_COPILOT` must be `false` for both. The Worker is described in `cloudflare.config.ts`. `scripts/check-deploy.mjs` refuses to build when these settings don't fit together.

---

## 1. Once: sign in

```powershell
npx cf auth login
```

`<account>` in the test address is the workers.dev subdomain of the Cloudflare account. It is in the dashboard under **Workers & Pages**.

## 2. Put a test version online

Set these in `.env`, or in the terminal as below:

```powershell
$env:SITE_ENV = 'staging'; $env:SITE_URL = 'https://delorijnraadgevers-test.<account>.workers.dev'; $env:ENABLE_AI_COPILOT = 'false'
```

```powershell
npm run deploy
```

Check the pages, the menu on a phone, and the form. Without mail settings the form shows the phone number and a filled-in e-mail.

## 3. Connect the mail

Follow `docs/CONTACT_FORM.md` to get the values, then put them in a file called `.secrets` in the project folder. Git ignores it.

```
MS_TENANT_ID=
MS_CLIENT_ID=
MS_CLIENT_SECRET=
CONTACT_FROM_EMAIL=
```

Deploy the test version with them, and send yourself a message through the form:

```powershell
npm run deploy -- --secrets-file .secrets
```

Cloudflare keeps the secrets for the next deploys. Delete `.secrets` once the live site has them too, and store the values in the password manager.

## 4. Move the domain to Cloudflare

On 23 December 2026 the DNS of `delorijnraadgevers.nl` ran at the current web host (`webhostingserver.g1-dns.com` and `.one`). A Worker can only use the domain when Cloudflare runs its DNS.

1. In the Cloudflare dashboard, add `delorijnraadgevers.nl`. Cloudflare copies the DNS records it can find.
2. Compare them with the full list at the current host and add what is missing. **Mail depends on this:** the domain has an MX record pointing to `mail.delorijnraadgevers.nl`. Keep that record, the address of `mail`, and every TXT record (SPF, DKIM, DMARC). Set `mail` to **DNS only**.
3. If DNSSEC is on at the registrar, turn it off first. Otherwise the domain stops working after the next step.
4. Change the nameservers at the registrar to the two Cloudflare gives you, and wait until the domain is **Active**. The old website stays online in the meantime.

## 5. Go live

1. In Cloudflare's DNS, remove the A, AAAA and CNAME records of `delorijnraadgevers.nl` itself. The old site is now offline, so continue straight away.
2. Deploy:

   ```powershell
   $env:SITE_ENV = 'production'; $env:SITE_URL = 'https://delorijnraadgevers.nl'; $env:ENABLE_AI_COPILOT = 'false'
   ```

   ```powershell
   npm run deploy -- --secrets-file .secrets
   ```

3. Send `www` to the main address: replace its records with one proxied `AAAA` record, `100::`, and add the redirect rule **Redirect from WWW to root** under **Rules**.
4. Check the homepage, one old address (`/vacature/` should open `/werkenbij/`), and `www`. Send a message through the form and reply to it.
5. Submit `https://delorijnraadgevers.nl/sitemap-index.xml` in Google Search Console.

Keep the old hosting for a few weeks. To go back, remove the domain from the Worker and restore the old A record.

## 6. Later changes

Change content with `npm run dev` and `/keystatic`, commit, and deploy again. The live site changes only when you deploy.

To deploy on every push, connect the client's own Git repository in the dashboard: **Workers & Pages > delorijnraadgevers > Settings > Build**.

| Setting | Value |
|---|---|
| Build command | `npm run build:cloudflare` |
| Deploy command | `npx cf deploy --prebuilt` |
| Production branch | `master` |
| Builds for other branches | off |
| Build variables | `SITE_ENV`, `SITE_URL` and `ENABLE_AI_COPILOT` as in the live column |

Do the first live deploy by hand (step 5), so the secrets are already there.

---

## Good to know

- **Try the Worker on your own computer:** `npm run build`, then `npm run preview`. It runs in Cloudflare's own runtime. Secrets come from a `.dev.vars` file, and only the ones declared in `cloudflare.config.ts` for that `SITE_ENV`.
- **Node or Cloudflare:** `npm run dev` and builds with `ENABLE_AI_COPILOT=true` use Node, because Keystatic and the Copilot save files to disk there. Every other build is for Cloudflare. The switch is `runsOnNode` in `astro.config.mjs`.
- **Editing online:** `/keystatic` answers 404 on Cloudflare. Letting De Lorijn edit in the browser needs Keystatic's GitHub mode (`docs/SECURITY.md`, section 2), which hasn't been set up or tested on Workers.
- **Leave `TRUST_PROXY` unset.** The visitor's address already comes from Cloudflare. Turning it on would let visitors fake it.
- **Rate limit:** the form uses Cloudflare's limiter (5 per minute per visitor, per Cloudflare location) on top of the one in memory.
- **Errors** of the form are in the dashboard under **Observability**.
- **Old addresses:** every page in the old site's sitemap still works or redirects (checked 23 December 2026).
