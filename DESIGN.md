# Design: De Lorijn raadgevers

The design rules for this site. Tokens are defined in `src/styles/global.css` (`@theme`), and the components that apply them live in `src/components/`. If this document and the code disagree, fix one of them so they match again.

---

## 1. Direction

**Design read:** corporate site of a land and real estate consultancy for (semi) overheden, bedrijven and particulieren, in an editorial-minimal language with photography of the Gelderland landscape.

**Dial:** ENERGY 2 / RHYTHM 3 / MOTION 2 (one opening per page, a few scroll effects, page transitions). See Motion.

The look combines two references the client's agency picked:

| Taken from | What | Why it suits De Lorijn |
|---|---|---|
| miligram.pt (editorial minimalism) | Large light serif headlines, hairlines, asymmetric two-column lists, full-width dark sections | Nine services can be read as one calm list, and the serif sits next to the classic wordmark |
| wood-base.nl (organic minimalism) | Large landscape photo in the hero, square photos, round buttons as the only round shape | The work is about real land, so the land is what you see first |

**Motif: verkaveling.** Photos end in one slanted line, like the long plots between the dikes in the Betuwe. Use `parcel-start`, `parcel-end` or `parcel-both` on photos only. The width of the slant is `--parcel`.

### Decisions and their reasons

| Decision | Reason |
|---|---|
| Blue is the main colour, orange-red is for buttons only | Client brief: the logo keeps its three colours, the rest of the design uses two |
| Header and footer are white | The logo is never recoloured, and it needs a light background |
| Newsreader for headings | A news serif with sturdy letters: it reads as established (since 1938) without looking old |
| Libre Franklin for text | A plain, legible grotesque that stays readable in long legal explanations |
| Services are an open list, not cards | Visitors compare nine subjects by reading, and nothing has to be opened first |
| Client groups are three plots next to each other | They are equal, and side by side they show the motif at its clearest |
| "1938" is the largest thing on the page | It is the strongest fact De Lorijn has, and it was missing from the old homepage |
| Certifications come after the team, named in text | They support the people. The source logos are small, so they are shown at their real size |
| No icons, no arrows | Every link says where it goes |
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
| Brand | `brand-50` to `brand-950` | `600` is the blue of the wordmark. Headings (`900`), links (`700`), dark sections (`900`), light sections (`50`) |
| Action | `action-500` to `action-800` | Filled buttons only: `600`, hover `700`, pressed `800`. `500` is the logo colour and is too light for white text |
| Neutral | `neutral-50` to `neutral-950` | Text, hairlines (`300`), form borders (`500`) |
| Status | `success-*`, `warning-*`, `danger-*` | `danger` for form errors, `warning` for developer notices |
| Base | `white`, `black` | |

Contrast ratios, computed with the WCAG formula:

| Pair | Ratio |
|---|---|
| White on `action-600` | 4.75 |
| White on `action-700` | 6.30 |
| White on `brand-900` | 13.57 |
| `brand-600` on white | 7.22 |
| `neutral-500` on white | 5.70 |
| `action-600` on `brand-900` | 2.86, too low: don't put an orange button on a dark section. Use `inverse`, or a white panel |

### Typography

| Token | Font | Use |
|---|---|---|
| `font-serif` | Newsreader | `Heading` sizes `display` to `md` |
| `font-sans` | Libre Franklin | Everything else |

Astro's font API downloads both at build time and serves them from our own domain (`fonts` in `astro.config.mjs`, `<Font>` in `Layout.astro`). Visitors make no request to Google.

| `Heading size` | Range | Typical use |
|---|---|---|
| `display` | 36 to 68px | Homepage H1 |
| `2xl` | 34 to 56px | H1 on other pages |
| `xl` | 30 to 46px | Section H2 (default) |
| `lg` | 24 to 32px | Text section H2, group titles |
| `md` | 22px | Names, vacancies |
| `sm`, `xs` | 18px, 16px sans | Service names, small titles |

`Text` sizes: `lead`, `body` (default), `sm`, `xs`. Tones: `muted` (default), `default`, `subtle`, `inverse`, `inverse-muted`.

### Spacing, layout, shape

| Thing | Standard |
|---|---|
| Page width and gutters | `Container`: 82rem, `px-4 sm:px-8 lg:px-12` |
| Section rhythm | `Section spacing`: `md` text blocks, `lg` default, `xl` |
| Section tones | `default` white, `muted` blue-white, `inverse` navy (sets `data-surface="dark"` for the focus ring) |
| Radius | Round for buttons, a hint of rounding for inputs and status labels, none for photos and panels |
| Shadow | None. Hairlines and tone separate things |

Breakpoints are Tailwind's defaults. Three states are designed: phone, tablet (`sm`/`md`) and desktop (`lg`, where the menu, the hero photo beside the text and the two-column lists start).

### Motion

Two gestures, both taken from the identity: **land opens along the parcel line** and **large type rises from its baseline**. Nothing bounces, loops, slides sideways or plays by itself, because this is a firm people call about expropriation and inheritance.

| Class (`src/styles/global.css`) | Where | Why |
|---|---|---|
| `rise-words` | H1 of the homepage, on load | Brings the eye to what De Lorijn does |
| `land-open` | Photo at the top of a page, on load | Shows the parcel cut being made |
| `land-drift` | Homepage photo, while scrolling | Depth, on one photo only |
| `land-open-scroll` | Client group and listing photos | Marks a new subject |
| `rise-digits` | "1938" | The strongest fact gets the strongest moment |
| `settle-in` | Portraits on the homepage | The team arrives person by person |
| `parcel-hover` | Service rows | Shows which row you are on |
| `plots` | Client group photos | The group you point at gets more room |
| `@view-transition` | Between pages | A short cross-fade, with the header standing still |

Rules:

- Body text, buttons, forms and contact details never animate in. Someone in a hurry must not wait for them.
- Every effect sits inside `prefers-reduced-motion: no-preference` and ends in the normal state, so without it the page is complete.
- Write scroll effects with separate `animation-*` properties. With the `animation` shorthand the CSS minifier breaks them, and only in the production build.
- No carousels. They hide content that the brief wants visible.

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
| `Button` | `<a>` with `href`, otherwise `<button>`. Variants `primary`, `secondary`, `inverse`, `link`; sizes `sm`, `md`; `block`. For a link inside other markup use `buttonVariants()` |
| `Heading`, `Text` | All headings and copy. `as` picks the element, `size` and `tone` the look |
| `Photo` | Responsive photo from `src/assets/images/`, by path. `priority` for the one photo at the top of a page |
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
| `about` | Founding year and the faces of the team |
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
2. **No skipped levels.** H1, H2 (section), H3 (item).
3. **Chrome is not content.** Header, footer, newsletter, and widget titles are **not** headings. Use `<p>` (`<Heading as="p">`) so they stay out of the outline. The footer column titles follow this rule.
4. **Status labels are never headings.** Use `Badge`.
5. **Don't repeat the H1 as an H2** directly below it. Use `Text size="lead"` for an intro under the H1.
6. **"Sinds 1938"** is a `<p>`, not a heading.

---

## 5. Accessibility

- Landmarks: `<header>`, `<nav aria-label="…">`, `<main>`, `<footer>`. Each `<nav>` gets a distinct label.
- Key and value lists use `<dl>`.
- The mobile menu is a native `<dialog>`: focus stays inside and Escape closes it.
- Interactive elements are real `<a href>` or `<button>`. Never a clickable `<div>`.
- Every color pair meets WCAG AA. Check new tokens before shipping.
- Focus styles are never removed. If a component needs a custom focus style, keep 3:1 contrast on light and dark sections.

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
