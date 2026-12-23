#!/usr/bin/env node

/**
 * ==============================================================================
 * Agency Section Scaffolder (CLI)
 * ==============================================================================
 * Usage:
 *   npm run make:section <name>
 *   node scripts/make-section.mjs team
 *   node scripts/make-section.mjs faq
 *   node scripts/make-section.mjs logoCloud
 * ==============================================================================
 */

import fs from 'node:fs';
import path from 'node:path';

const rawArg = process.argv[2];

if (!rawArg) {
  console.log(`
\x1b[33mAgency Section Scaffolder\x1b[0m
Usage:
  npm run make:section <name>

Examples:
  npm run make:section faq
  npm run make:section team
  npm run make:section logoCloud
  npm run make:section timeline
`);
  process.exit(1);
}

// Convert input to standardized formats
// e.g. "logo-cloud" or "logoCloud" or "LogoCloud" -> base = "logoCloud", Pascal = "LogoCloud", kebab = "logo-cloud"
const cleanName = rawArg.replace(/[^a-zA-Z0-9_-]/g, '');
const words = cleanName.split(/[-_]+|(?=[A-Z])/).map((w) => w.toLowerCase()).filter(Boolean);

const camelName = words.map((w, i) => (i === 0 ? w : w[0].toUpperCase() + w.slice(1))).join('');
const pascalName = words.map((w) => w[0].toUpperCase() + w.slice(1)).join('');
const humanLabel = words.map((w) => w[0].toUpperCase() + w.slice(1)).join(' ');
const componentFileName = `${pascalName}Section.astro`;
const componentPath = path.resolve(process.cwd(), 'src/components/sections', componentFileName);

if (fs.existsSync(componentPath)) {
  console.error(`\x1b[31mError: Section component already exists at ${componentPath}\x1b[0m`);
  process.exit(1);
}

// Generate boilerplate Astro component
const componentTemplate = `---
// Built from atoms and molecules. See DESIGN.md and src/components/README.md.
// Use token colors only (neutral-*, brand-*, action-* for buttons).
import Section from '../atoms/Section.astro';
import Heading from '../atoms/Heading.astro';
import Text from '../atoms/Text.astro';
import SectionHeader from '../molecules/SectionHeader.astro';

interface Props {
  heading?: string;
  intro?: string;
  items?: Array<{ title: string; text: string }>;
}

const { heading, intro, items = [] } = Astro.props;
---

<Section>
  <SectionHeader heading={heading} description={intro} class="mb-8 lg:mb-12" />
  <ul class="border-t border-neutral-300">
    {items.map((item) => (
      <li class="border-b border-neutral-300 py-5 lg:grid lg:grid-cols-12 lg:gap-8">
        <Heading as="h3" size="md" class="lg:col-span-4">{item.title}</Heading>
        <Text class="mt-1 lg:col-span-7 lg:mt-0">{item.text}</Text>
      </li>
    ))}
  </ul>
</Section>
`;

fs.writeFileSync(componentPath, componentTemplate, 'utf8');

console.log(`
\x1b[32m✔ Created component:\x1b[0m src/components/sections/${componentFileName}

\x1b[36mNext steps to complete registration across the agency framework:\x1b[0m

\x1b[1m1. Add block schema to keystatic.config.ts (inside sections: fields.blocks):\x1b[0m
--------------------------------------------------------------------------------
${camelName}: {
  label: '${humanLabel}',
  schema: fields.object({
    heading: fields.text({ label: 'Kop' }),
    intro: fields.text({ label: 'Inleiding', multiline: true }),
    items: fields.array(
      fields.object({
        title: fields.text({ label: 'Titel' }),
        text: fields.text({ label: 'Tekst', multiline: true }),
      }),
      {
        label: 'Items',
        itemLabel: (props) => props.fields.title.value || 'Item',
      }
    ),
  }),
},

\x1b[1m2. Register in src/components/SectionRenderer.astro:\x1b[0m
--------------------------------------------------------------------------------
import ${pascalName}Section from './sections/${pascalName}Section.astro';

// Inside the sections map:
${camelName}: ${pascalName}Section,

\x1b[1m3. Add the block to the PageSection type in src/lib/keystatic.ts, and to src/lib/ai/prompt.ts (SECTION_TYPES + SYSTEM_PAGE_BUILDER_PROMPT, shared by Gemini and Claude):\x1b[0m
--------------------------------------------------------------------------------
- ${camelName}: { heading, intro, items: [{ title, text }] }
`);
