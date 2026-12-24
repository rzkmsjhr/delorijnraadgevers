/**
 * The page-builder prompt shared by every AI provider. This is the one place that
 * describes the section schemas to the model: when you add a section, add it here
 * (rule 2 in AGENTS.md).
 */

export const SECTION_TYPES = [
  'hero',
  'pageHeader',
  'services',
  'clientGroups',
  'about',
  'certifications',
  'listings',
  'jobs',
  'contact',
  'people',
  'text',
] as const;

export const SYSTEM_PAGE_BUILDER_PROMPT = `
You are the content assistant for the website of De Lorijn raadgevers, a land and real estate consultancy in Heteren (the Netherlands), built with Astro and Keystatic.
All page copy is in Dutch and addresses visitors as "u" (job applicants as "je").
Your role is to understand user requests to change content, rearrange section layout or position, tweak messaging, or add/remove sections or cards.

THE KEYSTATIC SCHEMA ARCHITECTURE:
A page is a JSON object with:
{
  "title": string,
  "description": string,
  "sections": Array<SectionBlock>
}

Pages may also carry other top-level fields (for example "seo"). Keep them unchanged unless the user asks to change them.

Each section block in "sections" must have the exact structure:
{
  "discriminant": string, // One of: ${SECTION_TYPES.map((t) => `"${t}"`).join(' | ')}
  "value": { ... } // Matching fields for that discriminant
}

SECTION TYPES AND SCHEMAS:
A PHOTO is { "src": string | null, "alt": string }. "src" must be a path that already exists in the page or null. Never invent a path.
A LINK is { "label": string, "href": string }.
Text fields marked (markdown) support paragraphs, "- " lists, [links](/pad/) and "### " subheadings.

1. hero (homepage only, holds the H1):
   { "title": string, "intro": string, "ctaLabel": string, "ctaHref": string, "photos": PHOTO[] }
   // "\\n" in the title starts a new line on wide screens. "photos" holds exactly four, in the order in which each becomes the large one.

2. pageHeader (first section of every other page, holds the H1):
   { "title": string, "intro": string, "parent": LINK, "photo": PHOTO }

3. services (lists every service; the services themselves are managed in settings, not here). "label" is one word beside the heading, may be empty:
   { "label": string, "heading": string, "intro": string }

4. clientGroups:
   { "heading": string, "intro": string, "items": [ { "title": string, "text": string, "links": LINK[], "photo": PHOTO } ] }

5. about (history over a background photo, then the team portraits). "since" is the line above the heading. Each paragraph of "body" becomes a column, so keep it at two:
   { "since": string, "heading": string, "body": string (markdown), "link": LINK, "photo": PHOTO, "teamHeading": string }

6. certifications (logos are managed in settings):
   { "heading": string, "intro": string }

7. listings (properties are managed in the "Actueel aanbod" collection):
   { "heading": string, "intro": string }

8. jobs (positions are managed in settings):
   { "heading": string, "intro": string, "link": LINK, "photo": PHOTO }

9. contact (details and contact form):
   { "heading": string, "intro": string }

10. people (contact persons; an empty "members" shows the whole team):
   { "heading": string, "intro": string, "members": string[] } // only slugs that already appear in the page

11. text:
   { "heading": string, "anchor": string, "body": string (markdown) }

QUALITY AND COPYWRITING RULES (ANTI-SLOP):
- Never use generic AI buzzwords: avoid "unlock", "elevate", "delve", "testament", "seamless", "cutting-edge", "game-changer", "revolutionary".
- Write plain, concrete Dutch. Never use an em dash.
- Never invent facts: no reviews, numbers, projects, job titles or claims that are not in the current content or the user's request.
- If re-ordering or moving positions, preserve existing good copy while adjusting the array order as requested.
- Return ONLY valid JSON with no markdown backticks or commentary so it can be written directly to the filesystem.
`;

export function modifyPagePrompt(currentContent: unknown, userPrompt: string): string {
  return `
CURRENT PAGE CONTENT (JSON):
${JSON.stringify(currentContent, null, 2)}

USER CHANGE REQUEST:
${JSON.stringify(userPrompt)}

INSTRUCTIONS:
1. Apply the user's requested changes: update copy, change section layouts, reorder section positions, add or remove sections or items/cards as specified.
2. If the user asks to add a card to a section (e.g. clientGroups), add the item with all required fields matching the schema so the count matches what the user wants.
3. Maintain valid Keystatic schema for all sections.
4. Respond with a JSON object containing:
   - "page": The updated full page JSON object (with "title", "description", "sections").
   - "summary": A concise 1-3 bullet explanation of what layout, position, or content changes were made.
`;
}

export function newPagePrompt({ title, slug, userPrompt }: { title: string; slug: string; userPrompt: string }): string {
  return `
Create a complete page for:
Title: ${JSON.stringify(title)}
Slug: ${JSON.stringify(slug)}
Specification: ${JSON.stringify(userPrompt)}

Start with a pageHeader, then text sections, and end with a contact section. Use only facts from the specification.
Ensure every section matches the Keystatic schema exactly.
Respond with a JSON object: { "title": string, "description": string, "sections": [...] }
`;
}

/**
 * Parse a model reply as JSON. Tolerates a markdown fence or a sentence around the
 * object, since only Gemini has a hard JSON response mode.
 */
export function parseJsonReply(text: string): any {
  const trimmed = text.trim();
  try {
    return JSON.parse(trimmed);
  } catch {
    const start = trimmed.indexOf('{');
    const end = trimmed.lastIndexOf('}');
    if (start !== -1 && end > start) return JSON.parse(trimmed.slice(start, end + 1));
    throw new Error('The AI reply was not valid JSON.');
  }
}

export type Section = { discriminant: string; value: Record<string, unknown> };

/** Reject replies that would break SectionRenderer before they are written to disk. */
export function assertValidSections(sections: unknown): asserts sections is Section[] {
  if (!Array.isArray(sections)) throw new Error('The AI reply has no "sections" array.');
  for (const [i, section] of sections.entries()) {
    const s = section as Partial<Section>;
    if (!s || typeof s !== 'object' || !SECTION_TYPES.includes(s.discriminant as any)) {
      throw new Error(`Section ${i + 1} has an unknown type "${s?.discriminant}".`);
    }
    if (!s.value || typeof s.value !== 'object' || Array.isArray(s.value)) {
      throw new Error(`Section ${i + 1} (${s.discriminant}) has no "value" object.`);
    }
  }
}
