# Agency Development Standards & Architecture Guide

> **Official Standard Operating Procedure (SOP)** for 30+ engineers and designers building and delivering client web applications with **Astro 7**, **Keystatic CMS**, **Tailwind CSS v4**, and **Google Gemini or Anthropic Claude AI**.

---

## 1. Core Architectural Mental Model

This framework replaces heavy dynamic CMS stacks (e.g., WordPress, Strapi, Contentful) with a **Git-backed static/edge engine**:

```
+-----------------------------------------------------------------------------+
|                               AGENCY ENGINE                                 |
|                                                                             |
|  [ Content Layer ]     JSON Content in Git (src/content/pages/*.json)       |
|  [ Admin Layer ]       Keystatic CMS (/keystatic) - Zero Database           |
|  [ UI Block Engine ]   Modular Astro Island Sections (src/components/...)   |
|  [ AI Copilot ]        Gemini or Claude (AI_PROVIDER), browser bar + CLI    |
|  [ Styling ]           Tailwind CSS v4 Engine                               |
+-----------------------------------------------------------------------------+
```

### Why This Stack?
1. **Zero Database Vulnerabilities & Maintenance**: No SQL injections, no database migrations, no monthly server patch cycles.
2. **Infinite Scaling & Top Web Vitals**: Static or Edge SSR responses guarantee 95-100 Google Lighthouse scores out of the box.
3. **Everything in Git**: Full version history, branching, and automated client backups without third-party plugins.

---

## 2. Team Git & Branching Strategy

To avoid merge conflicts between 30 developers and client CMS content editors, adhere strictly to this branch architecture:

```
[ feature/client-brief ] ---> [ staging ] (Client Edit / AI Copilot) ---> [ production / master ]
          ^                        |
          |                        v
  Devs work locally       Client edits copy & layouts
  on isolated tasks       via Keystatic or Gemini Copilot
```

### Branch Responsibilities:
- **`production` (or `master`)**:
  - Contains only reviewed, signed-off code and approved client content.
  - Linked to live production hosting (Cloudflare Workers, see `docs/DEPLOY_CLOUDFLARE.md`).
  - `ENABLE_AI_COPILOT="false"` (AI Bar and CMS links are hidden from live visitors).
- **`staging`**:
  - Connected to the client staging deployment (e.g., `staging.clientdomain.com`).
  - `ENABLE_AI_COPILOT="true"`: Clients and project managers can prompt the AI Copilot or use `/keystatic` to modify text and imagery.
  - Keystatic commits content directly to the `staging` branch via GitHub mode.
- **`feature/<name>`**:
  - Individual dev branches for new sections, custom integrations, or client requests.
  - Merged into `staging` via Pull Request.

### Pushing Staging Changes to Production:
When the client approves the staging site, developers trigger the GitHub Action:
**Actions &rarr; "Publish Staging to Production"** or create a PR `staging -> master`.

---

## 3. Developing New Sections (The 3-Minute Routine)

Do not handcraft section plumbing from scratch. Use the scaffolding CLI tool:

### Step 1: Run the Scaffolder
```bash
npm run make:section faq
```
This generates `src/components/sections/FaqSection.astro` following all typography and responsive standards.

### Step 2: Register in `keystatic.config.ts`
Add the printed schema block into `sections: fields.blocks({ ... })`.

### Step 3: Register in `src/components/SectionRenderer.astro`
Add the switch case so Astro knows which component renders the block.

### Step 4: Add to `src/lib/ai/prompt.ts`
Add the section to `SECTION_TYPES` and describe its fields in `SYSTEM_PAGE_BUILDER_PROMPT`. Both AI providers (Gemini and Claude) use this prompt, and replies with unknown section types are rejected.

---

## 4. Multi-Page Standards

Every page must use `src/layouts/Layout.astro` and provide semantic SEO props:

```astro
---
import Layout from '../layouts/Layout.astro';
import SectionRenderer from '../components/SectionRenderer.astro';
import { getPage } from '../lib/keystatic';

const pageData = await getPage('about');
---

<Layout
  title={pageData?.title || 'About Us | Agency'}
  description={pageData?.description || 'Company history and mission.'}
  pageSlug="about"
>
  {pageData?.sections?.map((section) => (
    <SectionRenderer section={section} />
  ))}
</Layout>
```

Passing `pageSlug="about"` automatically scopes the floating Gemini Copilot and its unlimited Undo history to the `about` page.

---

## 5. Client Handoff Checklist

Before turning over a project to the account manager or client:

1. **Verify Staging Environment Variables**:
   Ensure `KEYSTATIC_STORAGE_KIND="github"`, `KEYSTATIC_REPO_OWNER`, and `KEYSTATIC_REPO_NAME` are configured in your hosting dashboard.
2. **Test GitHub Authentication**:
   Verify the client can log in through the CMS entry path (`/<CMS_PATH>`, or `/keystatic` on staging without one) and commit changes. See [`SECURITY.md`](SECURITY.md#2-cms-on-the-live-site-t11).
3. **Test AI Copilot & Undo**:
   Run a test prompt in the floating bar and click **↶ Undo (1)** to confirm the rollback works smoothly.
4. **Audit Web Vitals**:
   Confirm Lighthouse performance is >= 95.
5. **Verify Production Lock**:
   Ensure `ENABLE_AI_COPILOT="false"` on the production environment.
6. **SEO Launch Checklist**:
   Set `SITE_URL` and `SITE_ENV="production"`, then go through the launch checklist in [`SEO.md`](SEO.md#5-launch-checklist).
