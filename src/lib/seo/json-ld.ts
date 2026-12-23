/**
 * Typed schema.org builders and a safe serializer for <script type="application/ld+json">.
 *
 * Everything here is pure, with no Astro imports, so it can be unit-tested and reused
 * by any page. Pages render the result with the <JsonLd> atom.
 */
import type {
  BlogPosting,
  BreadcrumbList,
  FAQPage,
  Graph,
  Organization,
  Thing,
  WebPage,
  WebSite,
  WithContext,
} from 'schema-dts';

/**
 * Serialize JSON-LD so it can be embedded in an HTML <script> safely.
 *
 * JSON.stringify alone is not enough: a CMS string containing `</script>` would
 * end the script element early and allow HTML injection. Escaping `<`, `>`, and `&`
 * as \u escapes keeps the JSON identical to parsers while making it inert to the
 * HTML tokenizer. U+2028/U+2029 are escaped because older JS engines treat them
 * as line terminators.
 */
const LINE_SEPARATOR = new RegExp(String.fromCharCode(0x2028), 'g');
const PARAGRAPH_SEPARATOR = new RegExp(String.fromCharCode(0x2029), 'g');

export function serializeJsonLd(data: unknown): string {
  return JSON.stringify(data)
    .replace(/</g, '\\u003c')
    .replace(/>/g, '\\u003e')
    .replace(/&/g, '\\u0026')
    .replace(LINE_SEPARATOR, '\\u2028')
    .replace(PARAGRAPH_SEPARATOR, '\\u2029');
}

// ---------------------------------------------------------------------------
// Builders. Each node has a stable @id so nodes can reference each other.
// ---------------------------------------------------------------------------

export type PageSchemaType = 'WebPage' | 'AboutPage' | 'ContactPage' | 'CollectionPage' | 'FAQPage';

export interface OrganizationInput {
  name: string;
  url: string;
  logo?: string;
  email?: string;
  telephone?: string;
  description?: string;
  foundingDate?: string;
  address?: { street: string; postalCode: string; city: string; country: string };
  sameAs?: string[];
}

export interface PageInput {
  url: string;
  name: string;
  description?: string;
  type?: PageSchemaType;
  language?: string;
}

export interface Crumb {
  name: string;
  url: string;
}

export interface Faq {
  question: string;
  answer: string;
}

const ids = (origin: string) => ({
  organization: `${origin}/#organization`,
  website: `${origin}/#website`,
});

export function organizationNode(input: OrganizationInput): Organization {
  const origin = new URL(input.url).origin;
  return {
    '@type': 'Organization',
    '@id': ids(origin).organization,
    name: input.name,
    url: input.url,
    ...(input.description && { description: input.description }),
    ...(input.logo && { logo: input.logo }),
    ...(input.email && { email: input.email }),
    ...(input.telephone && { telephone: input.telephone }),
    ...(input.foundingDate && { foundingDate: input.foundingDate }),
    ...(input.address && {
      address: {
        '@type': 'PostalAddress',
        streetAddress: input.address.street,
        postalCode: input.address.postalCode,
        addressLocality: input.address.city,
        addressCountry: input.address.country,
      },
    }),
    ...(input.sameAs?.length && { sameAs: input.sameAs }),
  };
}

export function websiteNode(input: { url: string; name: string; language?: string }): WebSite {
  const origin = new URL(input.url).origin;
  return {
    '@type': 'WebSite',
    '@id': ids(origin).website,
    url: input.url,
    name: input.name,
    publisher: { '@id': ids(origin).organization },
    ...(input.language && { inLanguage: input.language }),
  };
}

export function webPageNode(input: PageInput, breadcrumbId?: string): WebPage {
  const origin = new URL(input.url).origin;
  return {
    '@type': input.type ?? 'WebPage',
    '@id': `${input.url}#webpage`,
    url: input.url,
    name: input.name,
    ...(input.description && { description: input.description }),
    ...(input.language && { inLanguage: input.language }),
    isPartOf: { '@id': ids(origin).website },
    about: { '@id': ids(origin).organization },
    ...(breadcrumbId && { breadcrumb: { '@id': breadcrumbId } }),
  } as WebPage;
}

export function breadcrumbNode(pageUrl: string, crumbs: Crumb[]): BreadcrumbList {
  return {
    '@type': 'BreadcrumbList',
    '@id': `${pageUrl}#breadcrumb`,
    itemListElement: crumbs.map((crumb, i) => ({
      '@type': 'ListItem',
      position: i + 1,
      name: crumb.name,
      item: crumb.url,
    })),
  };
}

export function faqNode(pageUrl: string, faqs: Faq[]): FAQPage {
  return {
    '@type': 'FAQPage',
    '@id': `${pageUrl}#faq`,
    mainEntity: faqs.map((faq) => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: { '@type': 'Answer', text: faq.answer },
    })),
  };
}

export interface ArticleInput {
  url: string;
  headline: string;
  description?: string;
  image?: string;
  datePublished: string;
  dateModified?: string;
  authorName?: string;
  section?: string;
  keywords?: string[];
  wordCount?: number;
  language?: string;
}

/** A blog post. The publisher is the site's Organization node. */
export function blogPostingNode(input: ArticleInput): BlogPosting {
  const origin = new URL(input.url).origin;
  return {
    '@type': 'BlogPosting',
    '@id': `${input.url}#article`,
    headline: input.headline,
    url: input.url,
    mainEntityOfPage: { '@id': `${input.url}#webpage` },
    datePublished: input.datePublished,
    dateModified: input.dateModified || input.datePublished,
    publisher: { '@id': ids(origin).organization },
    ...(input.description && { description: input.description }),
    ...(input.image && { image: input.image }),
    ...(input.authorName && { author: { '@type': 'Person', name: input.authorName } }),
    ...(input.section && { articleSection: input.section }),
    ...(input.keywords?.length && { keywords: input.keywords.join(', ') }),
    ...(input.wordCount && { wordCount: input.wordCount }),
    ...(input.language && { inLanguage: input.language }),
  };
}

/** Wrap nodes in a single @graph document, dropping empty entries. */
export function graph(nodes: Array<Thing | undefined | false>): Graph {
  return {
    '@context': 'https://schema.org',
    '@graph': nodes.filter(Boolean) as Thing[],
  };
}

export type JsonLdDocument = Graph | WithContext<Thing>;
