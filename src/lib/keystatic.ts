import { createReader } from '@keystatic/core/reader';
import keystaticConfig from '../../keystatic.config';

export const reader = createReader(process.cwd(), keystaticConfig);

export type PageSection = {
  discriminant:
    | 'hero'
    | 'pageHeader'
    | 'services'
    | 'clientGroups'
    | 'about'
    | 'certifications'
    | 'listings'
    | 'jobs'
    | 'contact'
    | 'people'
    | 'text';
  value: Record<string, any>;
};

export type PageData = {
  slug: string;
  title: string;
  description?: string;
  sections?: PageSection[];
};

export async function getPage(slug: string) {
  try {
    const page = await reader.collections.pages.read(slug);
    return page;
  } catch (error) {
    console.error(`Error reading page ${slug}:`, error);
    return null;
  }
}

export async function getAllPages() {
  try {
    const pages = await reader.collections.pages.all();
    return pages;
  } catch (error) {
    console.error('Error reading all pages:', error);
    return [];
  }
}

export async function getSiteSettings() {
  try {
    const settings = await reader.singletons.siteSettings.read();
    return settings;
  } catch (error) {
    console.error('Error reading site settings:', error);
    return null;
  }
}

/** The services, grouped. Shared by the services section, the contact form and the mobile menu. */
export async function getServices() {
  return reader.singletons.services.read();
}

export async function getCertifications() {
  return (await reader.singletons.certifications.read())?.items ?? [];
}

export async function getVacancies() {
  return reader.singletons.vacancies.read();
}

const byOrder = <T extends { entry: { order: number | null } }>(a: T, b: T) => (a.entry.order ?? 100) - (b.entry.order ?? 100);

/** Team members in display order. Pass slugs to get only those people. */
export async function getTeam(slugs?: readonly string[]) {
  const team = (await reader.collections.team.all()).sort(byOrder);
  return slugs?.length ? team.filter(({ slug }) => slugs.includes(slug)) : team;
}

export async function getListings() {
  return (await reader.collections.aanbod.all()).sort(byOrder);
}

export type TeamMember = Awaited<ReturnType<typeof getTeam>>[number];
export type Listing = Awaited<ReturnType<typeof getListings>>[number];

export async function getNavigation() {
  try {
    const nav = await reader.singletons.navigation.read();
    return nav;
  } catch (error) {
    console.error('Error reading navigation:', error);
    return null;
  }
}

type PageEntry = NonNullable<Awaited<ReturnType<typeof getPage>>>;

/** Maps a Keystatic page entry to the SEO props that <Layout> accepts. */
export function pageSeoProps(page: PageEntry) {
  const seo = page.seo;
  return {
    title: page.title,
    description: page.description || undefined,
    image: seo?.ogImage || undefined,
    noindex: seo?.noindex ?? false,
    schemaType: seo?.schemaType ?? 'WebPage',
    faqs: (seo?.faqs ?? []).map((f) => ({ question: f.question, answer: f.answer })),
  };
}
