/**
 * Builds /llms.txt and /llms-full.txt (https://llmstxt.org) from the Keystatic
 * page JSON, so AI assistants and answer engines get a clean, link-rich summary of
 * the site (GEO). Pages marked noindex are left out.
 */
import { getAllPages, getListings, getServices, getSiteSettings } from '../keystatic';
import { absoluteUrl } from '../site';

type Value = Record<string, unknown>;

const HEADING_KEYS = ['heading', 'title'];
const TEXT_KEYS = ['subtitle', 'intro', 'description', 'body'];
const ITEM_TITLE_KEYS = ['title', 'name', 'client', 'label', 'question'];
const ITEM_SKIP_KEYS = new Set(['link', 'ctaLink', 'href', 'isPopular', 'ctaLabel']);

const str = (v: unknown) => (typeof v === 'string' ? v.trim() : '');

/** One line of plain text (no markdown structure) for list items and link descriptions. */
const oneLine = (v: string) => v.replace(/\s+/g, ' ').trim();

function itemToBullet(item: Value): string | undefined {
  const titleKey = ITEM_TITLE_KEYS.find((k) => str(item[k]));
  const title = titleKey ? str(item[titleKey]) : '';
  const rest = Object.entries(item)
    .filter(([k, v]) => k !== titleKey && !ITEM_SKIP_KEYS.has(k) && str(v))
    .map(([, v]) => oneLine(str(v)));
  if (!title && rest.length === 0) return undefined;
  if ('quote' in item && str(item.quote)) {
    return `- "${oneLine(str(item.quote))}" (${[item.author, item.role, item.company].map(str).filter(Boolean).join(', ')})`;
  }
  return `- ${title ? `**${oneLine(title)}**` : ''}${title && rest.length ? ': ' : ''}${rest.join(' · ')}`;
}

/** Converts one section block to markdown. Works for any section shape, including new ones. */
export function sectionToMarkdown(section: { discriminant: string; value: Value }): string {
  const v = section.value ?? {};
  const lines: string[] = [];
  const heading = HEADING_KEYS.map((k) => str(v[k])).find(Boolean);
  if (heading) lines.push(`## ${oneLine(heading)}`, '');
  for (const key of TEXT_KEYS) {
    const text = str(v[key]);
    if (text && text !== heading) lines.push(text, '');
  }
  for (const value of Object.values(v)) {
    if (Array.isArray(value) && value.length && typeof value[0] === 'object') {
      const bullets = (value as Value[]).map(itemToBullet).filter(Boolean);
      if (bullets.length) lines.push(...(bullets as string[]), '');
    }
  }
  return lines.join('\n').trim();
}

/** The services live in settings, not in the page JSON, so they are added by hand. */
async function serviceLines(site: URL | undefined): Promise<string[]> {
  const services = await getServices();
  return (services?.groups ?? []).flatMap((g) =>
    g.items.map((i) => `- [${oneLine(i.title)}](${absoluteUrl(i.href, site)}): ${oneLine(i.summary)}`)
  );
}

async function indexablePages() {
  const pages = await getAllPages();
  return pages
    .filter(({ entry }) => !entry.seo?.noindex)
    .sort((a, b) => (a.slug === 'home' ? -1 : b.slug === 'home' ? 1 : a.slug.localeCompare(b.slug)));
}

// Trailing slash matches Astro's default directory build format and the canonical URLs.
const pagePath = (slug: string) => (slug === 'home' ? '/' : `/${slug}/`);

export async function buildLlmsTxt(site: URL | undefined): Promise<string> {
  const settings = await getSiteSettings();
  const pages = await indexablePages();
  const name = settings?.agencyName || 'Website';
  const summary = settings?.siteDescription || settings?.tagline || '';

  const lines = [`# ${name}`, ''];
  if (summary) lines.push(`> ${oneLine(summary)}`, '');
  const contact = [
    settings?.contactEmail && `E-mail: ${settings.contactEmail}`,
    settings?.contactPhone && `Telefoon: ${settings.contactPhone}`,
    settings?.location && `Plaats: ${settings.location}`,
  ].filter(Boolean);
  if (contact.length) lines.push(contact.join(' · '), '');

  lines.push("## Pagina's", '');
  for (const { slug, entry } of pages) {
    const desc = entry.description ? `: ${oneLine(entry.description)}` : '';
    lines.push(`- [${oneLine(entry.title)}](${absoluteUrl(pagePath(slug), site)})${desc}`);
  }
  const services = await serviceLines(site);
  if (services.length) lines.push('', '## Diensten', '', ...services);
  const listings = await getListings();
  if (listings.length) {
    lines.push('', '## Actueel aanbod', '');
    for (const { slug, entry } of listings) {
      lines.push(`- [${oneLine(entry.title)}](${absoluteUrl(`/aanbod/${slug}/`, site)}): ${oneLine(entry.summary)}`);
    }
  }
  lines.push('', '## Optional', '', `- [Volledige tekst](${absoluteUrl('/llms-full.txt', site)}): alle pagina's als markdown`);
  return lines.join('\n') + '\n';
}

export async function buildLlmsFullTxt(site: URL | undefined): Promise<string> {
  const settings = await getSiteSettings();
  const pages = await indexablePages();
  const name = settings?.agencyName || 'Website';

  const out = [`# ${name}: volledige tekst`, ''];
  if (settings?.siteDescription) out.push(`> ${oneLine(settings.siteDescription)}`, '');
  for (const { slug, entry } of pages) {
    out.push('---', '', `# ${oneLine(entry.title)}`, '', `URL: ${absoluteUrl(pagePath(slug), site)}`, '');
    if (entry.description) out.push(entry.description, '');
    for (const section of (entry.sections ?? []) as unknown as Array<{ discriminant: string; value: Value }>) {
      const md = sectionToMarkdown(section);
      if (md) out.push(md, '');
    }
  }
  out.push('---', '', '# Diensten', '', ...(await serviceLines(site)), '');
  for (const { slug, entry } of await getListings()) {
    out.push('---', '', `# ${oneLine(entry.title)}`, '', `URL: ${absoluteUrl(`/aanbod/${slug}/`, site)}`, '');
    if (entry.status) out.push(`Status: ${entry.status}`, '');
    out.push(entry.body, '');
  }
  return out.join('\n').trim() + '\n';
}
