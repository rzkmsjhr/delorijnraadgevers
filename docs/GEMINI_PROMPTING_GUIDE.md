# Gemini AI Prompting & Layout Customization Guide

> **This site:** the section names and schemas below belong to the starter's demo. The blocks of the De Lorijn site are listed in `src/lib/ai/prompt.ts` and `DESIGN.md`.

This project is standardized with **Astro 7**, **Keystatic CMS**, and **Google Gemini AI**.
All page content, section order, and layout styles are stored as structured JSON blocks in `src/content/pages/`. This makes it trivial to prompt Gemini to alter content, switch layouts, reorder section positions, or generate entirely new client landing pages.

---

## 1. Setting Up Your Gemini API Key

Open `.env` in the root of the project:

```env
GEMINI_API_KEY="YOUR_GEMINI_API_KEY_HERE"
GEMINI_MODEL="gemini-2.5-flash"
```

1. Get your free API key at [Google AI Studio](https://aistudio.google.com/app/apikey).
2. Paste it in place of `YOUR_GEMINI_API_KEY_HERE`.
3. Verify your connection anytime with:
   ```bash
   npm run ai:status
   ```

---

## 2. Three Ways to Prompt and Edit

### Method A: Terminal CLI Copilot (Fastest)

Run `npm run ai:prompt` with your natural language instruction:

```bash
# Reorder section positions
npm run ai:prompt "Move the stats section immediately after the hero, and put testimonials before pricing"

# Change component layout and styling
npm run ai:prompt "Change hero layout to centered with a punchy headline, and change services to a stacked list"

# Rewrite copy for a specific client niche
npm run ai:prompt "Adapt all content on the home page for a boutique AI engineering firm specializing in supply chain logistics"

# Create a brand new page from scratch
node scripts/ai-assistant.mjs --new="fintech-audit" --title="FinTech Platform Audit" "A high-converting audit landing page with hero, 3 audit tiers in pricing, client proof stats, and a consultation CTA"
```

### Method B: In-Browser Floating AI Copilot

When running `npm run dev`, look at the bottom-right corner of your browser:
1. The **Gemini AI Copilot** floating bar shows whether your key is active.
2. Click any of the preset buttons (*"Centered Hero"*, *"Stats to Top"*, *"Stacked Services"*) or type your own custom instruction.
3. Click **Prompt Gemini** (or **Prompt Claude**) — the backend API (`/api/ai/prompt`) updates the Keystatic JSON files and automatically refreshes your browser to show the new layout.

### Method C: Keystatic Visual CMS

Open `http://localhost:4321/keystatic` in your browser:
- **Visual Drag & Drop**: Grab section handles to reorder blocks effortlessly.
- **Form Controls**: Change dropdowns (e.g. switch `split-right` to `centered`), edit text fields, toggle featured badges.
- **Zero Database**: Every change commits directly to your local JSON files.

---

## 3. Supported Section Blocks & Layout Options

Every page is composed of blocks in `sections: [...]`. Gemini knows this schema and can manipulate any of these:

| Section | Identifier | Available Layout Options | Notable Fields |
|---|---|---|---|
| **Hero** | `hero` | `split-right`, `split-left`, `centered`, `minimal` | `kicker`, `title`, `highlightWord`, `subtitle`, `badgeText`, `primaryCtaText`, `secondaryCtaText`, `featuredMetricNumber` |
| **Services** | `services` | `grid-3`, `grid-2`, `stacked` | `tagline`, `heading`, `description`, `items: [{ title, summary, tag, deliverables }]` |
| **Features** | `features` | `2`, `3`, or `4` columns | `tagline`, `heading`, `description`, `items: [{ title, description, badge }]` |
| **Stats / Proof** | `stats` | `dark`, `bordered`, `clean` | `heading`, `subtitle`, `items: [{ value, label, detail }]` |
| **Case Studies** | `caseStudies` | 3-column project cards | `tagline`, `heading`, `items: [{ client, title, category, outcome, link }]` |
| **Testimonials** | `testimonials` | 2-column quotes | `tagline`, `heading`, `items: [{ quote, author, role, company }]` |
| **Pricing** | `pricing` | 2-column or multi-tier plans | `items: [{ name, price, period, description, isPopular, featuresList, ctaLabel }]` |
| **CTA Banner** | `ctaBanner` | `dark-panel`, `centered`, `split` | `heading`, `subtitle`, `primaryCtaText`, `secondaryCtaText`, `position` |
| **Rich Text** | `richText` | `prose`, `wide`, `full` | `title`, `body` (plain text or markdown) |

---

## 4. Example Prompts You Can Copy & Paste

### Changing Layouts & Visual Hierarchy
- *"Switch hero to split-left with an editorial feel, change the stats layout to dark contrast, and make the services 2-column cards."*
- *"Change the CTA banner position to 'split' and make the hero centered with an emerald badge."*

### Reordering Section Positions
- *"Reorder the page sections so the order is: hero -> caseStudies -> stats -> services -> testimonials -> pricing -> ctaBanner."*
- *"Place a richText section right after the hero explaining our engineering philosophy, followed by features."*

### Repurposing Content for New Agency Clients
- *"Rewrite this landing page for a mobile app development agency called 'Kite Studio'. Focus on iOS/Android native performance, 60fps animations, and Fortune 500 delivery."*
- *"Update the pricing section to show 3 tiers: MVP Prototype (\$8k), Full Product Build (\$24k), and Fractional CTO Retainer (\$5k/mo)."*

---

## 5. File Architecture

```
astro-keystatic/
├── .env                         <-- Put your GEMINI_API_KEY here
├── .env.example                 <-- Committed placeholder reference
├── keystatic.config.ts          <-- Keystatic schema (collections & singletons)
├── scripts/
│   └── ai-assistant.mjs         <-- CLI tool for prompting the AI Copilot
├── src/
│   ├── components/
│   │   ├── AiAssistantBar.astro <-- Floating in-browser prompt widget
│   │   ├── Header.astro         <-- Navigation with Keystatic quick-link
│   │   ├── Footer.astro
│   │   ├── SectionRenderer.astro<-- Dynamic block renderer
│   │   └── sections/            <-- Individual section components
│   │       ├── HeroSection.astro
│   │       ├── ServicesSection.astro
│   │       ├── FeaturesSection.astro
│   │       ├── StatsSection.astro
│   │       ├── CaseStudiesSection.astro
│   │       ├── TestimonialsSection.astro
│   │       ├── PricingSection.astro
│   │       ├── CtaSection.astro
│   │       └── RichTextSection.astro
│   ├── content/
│   │   ├── pages/               <-- Structured JSON page content
│   │   │   └── home.json
│   │   └── settings/            <-- Site & navigation singletons
│   │       ├── navigation.json
│   │       └── site.json
│   ├── lib/
│   │   ├── ai/                  <-- Provider layer (gemini.ts, claude.ts) + shared prompt.ts
│   │   └── keystatic.ts         <-- Type-safe Keystatic reader helpers
│   └── pages/
│       ├── index.astro          <-- Renders home page blocks
│       ├── [...slug].astro      <-- Dynamic pages
│       ├── 404.astro
│       └── api/
│           └── gemini/
│               └── prompt.ts    <-- API route for AI modifications
├── docs/                       <-- All long-form docs (index: docs/README.md)
├── AGENTS.md                   <-- AI agent rules
└── README.md
```
