# Design: De Lorijn raadgevers

The design rules for this site. Tokens are defined in `src/styles/global.css` (`@theme`), and the components that apply them live in `src/components/`. If this document and the code disagree, fix one of them so they match again.

---

## 1. Direction

**Design read:** corporate site of a land and real estate consultancy for (semi) overheden, bedrijven and particulieren, in an editorial-minimal language with photography of the Gelderland landscape.

**Dial:** ENERGY 2 / RHYTHM 3 / MOTION 2 (one opening per page, stacked cards, page transitions). See Motion.

The homepage follows the agency's Figma design (file "Team 1", desktop frame). That file has no tablet or phone frames, so those layouts were made in code. Sections that also appear on other pages (services, listings, jobs, certifications, contact) look the same there. The top of other pages, running text, contact persons and listing details were not in the design. They follow the homepage: the same two halves, photo corners, hairlines and light blue.

**Motif: verkaveling.** The long plots between the dikes in the Betuwe. On the homepage they are a watermark behind the services (`src/assets/icons/verkaveling.svg`). The services are on the homepage, the services page and the 404 page.

### Decisions and their reasons

| Decision | Reason |
|---|---|
| Blue is the main colour, orange-red is for buttons only | Client brief: the logo keeps its three colours, the rest of the design uses two. A service row you point at shows the same orange-red in its arrow |
| Header on the page background | The logo is never recoloured, and it needs a light background |
| The footer has no logo, but a photo in the shape of the logo mark | Designer's choice. The photo replaces the three colours only here, `Logo` itself stays as it is. The shape is `src/assets/icons/merkvorm.svg` |
| The footer repeats the way to the contact form instead of listing every service | Designer's choice. The menu and the office details follow below it |
| Newsreader for headings, in its regular weight | A news serif with sturdy letters: it reads as established (since 1938) without looking old |
| Libre Franklin for text | A plain, legible grotesque that stays readable in long legal explanations |
| The homepage opens with four photos that each become the large one once | Designer's choice. They show the range of the work: nature, infrastructure, building land and river |
| Services are three dark cards that stack | Each card is one kind of question. Every service keeps its explanation in view, and nothing has to be opened first |
| Client groups scroll past a heading that stays | The three groups are equal, and the heading keeps saying what the cards are |
| The history is told over a photo of the land | De Lorijn began with the land consolidation, so the text sits on what it is about |
| Certifications come after the team | They support the people. The names are in the text, because the source logos are small |
| Arrows only on buttons to the contact form and on service rows | The brief is about getting in touch, so that route has its own sign. In a service row the arrow shows that the whole row is a link. All other links are words |
| Jobs come after services, team and listings | Client brief |

### Principles

1. **Tokens only.** Every colour and font comes from a token. The default Tailwind palette is switched off, so `bg-slate-900` generates no CSS.
2. **Compose, don't restyle.** Sections are assembled from atoms and molecules. If a section needs a button or heading style that doesn't exist yet, add a variant to the atom.
3. **Semantics before looks.** Heading level (`as`) and visual size (`size`) are separate props.
4. **Only facts from De Lorijn.** No invented numbers, reviews, projects or job titles. Copy is Dutch, "u" for clients and "je" for applicants, without em dashes.

---

## 2. Tokens

### Colour

| Scale | Utility prefix | Use for |
|---|---|---|
| Brand | `brand-25` to `brand-950` | `600` is the blue of the wordmark. Page background (`25`), headings (`900`), links (`700`), dark sections (`900`), light sections and panels (`50`, `100`) |
| Night | `night-1` to `night-3` | The three service cards on `brand-900`, and the footer (`night-2`) |
| Action | `action-500` to `action-800` | Filled buttons only: `600`, hover `700`, pressed `800`. `500` is the logo colour and is too light for white text |
| Neutral | `neutral-50` to `neutral-950` | Text (`700`), hairlines (`200`, `300`), form borders (`400`). The Figma design has lighter form borders, but those are too faint to find for people with low vision (1.7, and 3 is the minimum) |
| Status | `success-*`, `warning-*`, `danger-*` | `danger` for form errors, `warning` for developer notices |
| Base | `white`, `black` | |

Contrast ratios, computed with the WCAG formula:

| Pair | Ratio |
|---|---|
| White on `action-600` | 4.75 |
| White on `action-700` | 6.53 |
| White on `brand-900` | 13.57 |
| White on the photo in `about` | 8.87 at its lightest possible spot |
| `brand-200` on `brand-900` | 8.81 |
| `brand-700` on `brand-100` | 7.46 |
| `neutral-700` on `brand-100` | 8.53 |
| `brand-600` on white | 7.22 |
| `neutral-500` on white | 5.70 |
| `neutral-400` on white | 3.14, for borders only |
| `action-600` on `brand-900` | 2.86, too low: don't put an orange button on a `brand-900` section. Use `link-inverse`, or a white panel |
| `action-600` on `night-2` | 3.69, enough for the edge of a button, so the footer can have one |
| `brand-300`, `brand-200` on `night-2` | 8.14, 11.38 |

### Typography

| Token | Font | Use |
|---|---|---|
| `font-serif` | Newsreader | `Heading` sizes `display` to `base` |
| `font-sans` | Libre Franklin | Everything else |

Astro's font API downloads both at build time and serves them from our own domain (`fonts` in `astro.config.mjs`, `<Font>` in `Layout.astro`). Visitors make no request to Google.

| `Heading size` | Range | Typical use |
|---|---|---|
| `display` | 40 to 72px | The two dark sections, `about` and `contact` |
| `2xl` | 36 to 60px | Every H1, section H2 (default) |
| `xl` | 30 to 48px | Team H2 |
| `lg` | 26 to 36px | Text section H2, group, client and listing titles |
| `md` | 22 to 30px | Service and vacancy rows, names |
| `base` | 20 to 24px | Smaller links in serif |
| `sm`, `xs` | 18px, 16px sans | Small titles |

`Text` sizes: `lead` (20px), `lg` (18px), `body` (default), `sm`, `xs`. Tones: `default`, `muted`, `subtle`, `inverse`, `inverse-muted`.

### Spacing, layout, shape

| Thing | Standard |
|---|---|
| Page width and gutters | `Container`: 82rem, `px-4 sm:px-8 lg:px-12` |
| Section rhythm | `Section spacing`: `md` text blocks, `snug` team and contact (96px on desktop), `lg` default (120px on desktop). Two `default` sections in a row share a background, so the second one starts higher up |
| Section tones | `default` page background, `tint` light blue (people), `inverse` navy (sets `data-surface="dark"` for the focus ring) |
| Footer edge | From `lg` up the photo in the footer grows with the window and reaches up to 138px over the section above. The last `Section` of a page has more room at the bottom for it. The contact form does not need that: its left side ends higher up |
| Two halves | From `lg` up the right half starts in the middle of the page: `lg:grid-cols-[1fr_50%] lg:gap-12`. Used for the page title and photo, running text and listing details, in line with the opening of the homepage |
| Running text | Several `text` sections in a row are one list, with a hairline above each |
| Radius | By size: 8px inputs, 10 to 24px photos (`Photo radius`), 24 to 32px cards and panels. Fully round is for buttons, status labels and the arrow circles. Photos that fill the width have none |
| Shadow | None. Hairlines and tone separate things |

Breakpoints are Tailwind's defaults. Three states are designed: phone, tablet (`sm`/`md`) and desktop (`lg`, where the menu, the moving opening and the stacked cards start). The Figma design covers desktop only.

### Motion

Three gestures: **photos come together** at the top of the homepage, **cards slide over each other** further down, and **the photo grows into place** on other pages. Nothing bounces or loops, because this is a firm people call about expropriation and inheritance. The opening of the homepage is the only thing that plays by itself: it runs once and stops.

| Class (`src/styles/global.css`) | Where | Why |
|---|---|---|
| `src/scripts/hero.ts` | Text and photos at the top of the homepage, on load | Goes from "what we do" to what that looks like. Timing from Figma: 1.2s for the opening, 0.7s per photo, 0.8s rest in between |
| `stack-card` | Service cards, on desktop | One kind of question at a time. Off in windows too low to show a whole card |
| `land-open` | Photo at the top of other pages, on load | The same movement as the photos on the homepage, once and in 0.7s |
| `settle-in` | Portraits on the homepage | The team arrives person by person |
| Colour change, 250ms | Service rows | Shows which row you are on |
| `@view-transition` | Between pages | A short cross-fade, with the header standing still |

Rules:

- Buttons, forms and contact details never appear late. Someone in a hurry must not wait for them. The button in the opening moves along with the text, but it is there and works from the first frame.
- The opening lasts more than 5 seconds, so it has a stop button (WCAG 2.2.2). A click on a photo or a swipe stops it too. It does not run on phones and tablets before the photos are in view.
- The place of the photos in the opening is set with `translate`, never with `left` or `top`: those count as layout shift.
- Every movement sits inside `prefers-reduced-motion: no-preference` and ends in the normal state, so without it the page is complete. Sticky cards and headings only follow the visitor's own scrolling and stay on.
- Write scroll effects with separate `animation-*` properties. With the `animation` shorthand the CSS minifier breaks them, and only in the production build.
- No carousels for content. The photos in the opening are all in view the whole time, only their size changes.

---

## 3. Component architecture (atomic design)

```
src/components/
├── atoms/        Single-purpose primitives. No other components except atoms.
├── molecules/    Small combinations with one job (a section header, a form field, a person).
├── organisms/    Site chrome (Header, Footer, SeoHead, Analytics, AiAssistantBar).
├── sections/     Page blocks from the CMS, rendered by SectionRenderer.
└── SectionRenderer.astro   Maps Keystatic block discriminants to sections.
```

**Import direction:** `atoms ← molecules ← organisms / sections ← layouts / pages`.

| Atom | Purpose |
|---|---|
| `Button` | `<a>` with `href`, otherwise `<button>`. Variants `primary`, `secondary`, `link`, `link-inverse`; sizes `sm`, `md`, `lg`; `block`; `arrow` for the way to the contact form. For a link inside other markup use `buttonVariants()` |
| `Heading`, `Text` | All headings and copy. `as` picks the element, `size` and `tone` the look |
| `Photo` | Responsive photo from `src/assets/images/`, by path. `priority` for the one photo at the top of a page, `eager` for others in the first screen, `radius` by size |
| `Logo` | The original logo file. Never recolour or redraw it |
| `Section`, `Container` | Section shell and page width |
| `Prose` | Text from a Markdown field in the CMS |
| `Badge` | Status of a listing ("Verkocht onder voorbehoud"). Not for decoration |
| `JsonLd`, `Turnstile` | Structured data, bot check |

| Molecule | Purpose |
|---|---|
| `SectionHeader` | H2 with an optional introduction |
| `FormField` | Label, input, hint and error message, linked for screen readers |
| `PersonCard` | Team member with phone and e-mail. `compact` or `full` |
| `ContactDetails` | Phone, e-mail, address and route from the site settings |

| Section (CMS block) | Purpose |
|---|---|
| `hero`, `pageHeader` | Top of the homepage and of every other page. Holds the H1 |
| `services` | All services with their explanation (Diensten in Keystatic) |
| `clientGroups` | The three client groups |
| `about` | The history over a photo, then the faces of the team |
| `certifications` | Certifications and registers |
| `listings` | Actueel aanbod, with an empty state |
| `jobs` | Vacancies |
| `contact` | Contact details and form (see `docs/CONTACT_FORM.md`) |
| `people` | Contact persons for a subject, or the whole team |
| `text` | Heading with running text |

### Variants (`cva`) and class merging (`cn`)

Variants are defined with [`cva`](https://cva.style) and classes are joined with `cn()`, both from `src/lib/cn.ts`:

```astro
---
import { cn, cva, type VariantProps } from '../../lib/cn';

export const panelVariants = cva('p-6', {
  variants: { tone: { light: '…', dark: '…' } },
  defaultVariants: { tone: 'light' },
});

interface Props extends VariantProps<typeof panelVariants> { class?: string }
const { tone, class: className } = Astro.props;
---
<div class={cn(panelVariants({ tone }), className)}><slot /></div>
```

- One `cva()` per component, exported as `<name>Variants`, so the variant names double as the prop types. Use `compoundVariants` when a class depends on two props (a size that only applies to boxed buttons).
- Astro hoists `export` statements out of the frontmatter. Anything an exported `cva()` refers to must be exported too, or the build fails with "x is not defined".
- `cn()` runs [tailwind-merge](https://github.com/dcastil/tailwind-merge), so of two conflicting utilities the later one wins: `cn('px-6 bg-white', 'px-4')` gives `bg-white px-4`.

### Class overrides

Atoms and molecules accept a `class` prop, merged last with `cn()`, so a conflicting class in it wins over the variant. Still use it for **layout only**: margin, width, grid placement, order, and responsive size bumps such as `sm:text-xl`. If you find yourself overriding a background, padding, or radius, add a variant or prop instead.

---

## 4. Heading rules (SEO and accessibility)

1. **Exactly one `<h1>` per page.** On CMS pages it comes from the `hero` or `pageHeader` block.
2. **No skipped levels.** H1, H2 (section), H3 (item), H4 (service in a group).
3. **Chrome is not content.** Header, footer, newsletter, and widget titles are **not** headings. Use `<p>` (`<Heading as="p">`) so they stay out of the outline. The footer column titles follow this rule.
4. **Status labels are never headings.** Use `Badge`.
5. **Don't repeat the H1 as an H2** directly below it. Use `Text size="lead"` for an intro under the H1.
6. **The line above a heading** ("Sinds 1938 …", "Diensten") is a `<p>`, not a heading.

---

## 5. Accessibility

- Landmarks: `<header>`, `<nav aria-label="…">`, `<main>`, `<footer>`. Each `<nav>` gets a distinct label.
- Key and value lists use `<dl>`.
- The mobile menu is a native `<dialog>`: focus stays inside and Escape closes it.
- Interactive elements are real `<a href>` or `<button>`. Never a clickable `<div>`.
- Every color pair meets WCAG AA. Check new tokens before shipping.
- Focus styles are never removed. If a component needs a custom focus style, keep 3:1 contrast on light and dark sections.
- The header is sticky, so `scroll-padding-top` keeps anchors and focused links below it (`--header-height`). A covered service card comes to the front when the focus moves into it.

---

## 6. Do and don't

| Do | Don't |
|---|---|
| `<Button href="/contact/">Stel uw vraag</Button>` | `<a class="rounded-full bg-action-600 …">` in a section |
| `<Heading as="h2" size="lg">` for a smaller H2 | `<h3>` because "it looks the right size" |
| `text-brand-600` | `text-indigo-600` (generates nothing) |
| `<p class="…">Newsletter</p>` in the footer | `<h3>Newsletter</h3>` in the footer |
| Real client copy in `src/content/pages/*.json` | Lorem ipsum or buzzword filler |

---

## 7. Class names in production

Production builds rename Tailwind classes to short names (`md:grid-cols-3` → a random 4-character name like `k3vz`) with [`tailwindcss-obfuscator`](https://github.com/josedacosta/tailwindcss-obfuscator), run on the finished HTML and CSS by `src/integrations/obfuscate-classes.ts`. Its options (`prefix`, `randomLength`, `content`, `exclude`) are set in `astro.config.mjs`. Classes matching `exclude` (`prose*`, `not-prose`, `note-content`, `cky-*`) keep their names. Pages render first, so `cn()` always merges real class names. Dev keeps the real names, and so do staging builds with the Copilot on. What this means for your code:

- Don't target Tailwind classes from CSS files or `querySelector`. Use an `id`, a `data-*` attribute, or a semantic class that Tailwind doesn't style.
- Classes that appear in a script (e.g. `el.classList.add('hidden')`) are detected and kept automatically.
- To debug a renamed class, look it up in `dist/class-map.json`, or build with `OBFUSCATE_CLASSES=false`.

---

## 8. Checklist for a new section

1. `npm run make:section <name>` (the template already uses `Section`, `SectionHeader`, `Heading`, and `Text`).
2. Register it in `keystatic.config.ts`, `SectionRenderer.astro`, and `src/lib/ai/prompt.ts` (see `AGENTS.md`).
3. Use only token colors and existing atom and molecule variants, or add a variant there first.
4. Use H2 for the section title and H3 for item titles. No H1 unless it's a page header.
5. `npm run build`, then check the page at 375px, 768px, and 1280px widths.
