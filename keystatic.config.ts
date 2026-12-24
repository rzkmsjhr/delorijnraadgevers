import { config, fields, collection, singleton } from '@keystatic/core';

// Safe check for process.env in both browser and node environments
const getEnvVar = (key: string): string => {
  if (typeof process !== 'undefined' && process.env && process.env[key]) {
    return process.env[key]!;
  }
  try {
    return (import.meta as any).env?.[key] || '';
  } catch {
    return '';
  }
};

const storageMode = (getEnvVar('KEYSTATIC_STORAGE_KIND') as 'local' | 'github' | 'cloud') || 'local';
const repoOwner = getEnvVar('KEYSTATIC_REPO_OWNER');
const repoName = getEnvVar('KEYSTATIC_REPO_NAME');
const cloudProject = getEnvVar('KEYSTATIC_CLOUD_PROJECT');

// Page photos are picked from the files already in the repo, so one photo can be used on several pages.
const photoField = (label: string) =>
  fields.object(
    {
      src: fields.pathReference({
        label: 'Foto',
        description: 'Kies een bestand uit src/assets/images.',
        pattern: 'src/assets/images/{regio,kantoor}/*',
      }),
      alt: fields.text({
        label: 'Beschrijving van de foto',
        description: 'Voor bezoekers die de foto niet kunnen zien.',
      }),
    },
    { label }
  );

const linkFields = {
  label: fields.text({ label: 'Tekst' }),
  href: fields.text({ label: 'Pad of URL' }),
};

const markdownHint = 'Lege regel = nieuwe alinea. Opsomming: begin de regel met "- ". Link: [tekst](/pad/). Tussenkop: "### ".';

export default config({
  storage:
    storageMode === 'github' && repoOwner && repoName
      ? {
          kind: 'github',
          // Keystatic edits the repo's default branch: make `staging` the default
          // branch on GitHub (docs/AGENCY_STANDARDS.md). It has no branch setting.
          repo: `${repoOwner}/${repoName}` as `${string}/${string}`,
        }
      : storageMode === 'cloud'
      ? {
          kind: 'cloud',
        }
      : {
          kind: 'local',
        },
  ...(cloudProject ? { cloud: { project: cloudProject } } : {}),
  collections: {
    pages: collection({
      label: 'Pages',
      slugField: 'slug',
      path: 'src/content/pages/*',
      format: { data: 'json' },
      schema: {
        slug: fields.slug({ name: { label: 'Slug' } }),
        title: fields.text({ label: 'Page Title', validation: { isRequired: true } }),
        description: fields.text({ label: 'Meta Description', multiline: true }),
        seo: fields.object(
          {
            schemaType: fields.select({
              label: 'Page Type (structured data)',
              description: 'The schema.org type search engines see for this page.',
              options: [
                { label: 'Web Page', value: 'WebPage' },
                { label: 'About Page', value: 'AboutPage' },
                { label: 'Contact Page', value: 'ContactPage' },
                { label: 'Collection / Listing Page', value: 'CollectionPage' },
                { label: 'FAQ Page', value: 'FAQPage' },
              ],
              defaultValue: 'WebPage',
            }),
            ogImage: fields.text({
              label: 'Social Share Image',
              description: 'Path or URL of a 1200×630 image, e.g. /og/about.png. Leave empty to use the site default.',
            }),
            noindex: fields.checkbox({
              label: 'Hide from search engines',
              description: 'Adds noindex and leaves the page out of the sitemap and llms.txt.',
              defaultValue: false,
            }),
            faqs: fields.array(
              fields.object({
                question: fields.text({ label: 'Question' }),
                answer: fields.text({ label: 'Answer', multiline: true }),
              }),
              {
                label: 'FAQ structured data',
                description: 'Questions and answers that appear on this page. Output as FAQPage JSON-LD.',
                itemLabel: (props) => props.fields.question.value || 'Question',
              }
            ),
          },
          { label: 'SEO & Structured Data' }
        ),
        sections: fields.blocks(
          {
            hero: {
              label: 'Opening homepage',
              schema: fields.object({
                title: fields.text({
                  label: 'Titel (H1)',
                  description: 'Een nieuwe regel hier is ook een nieuwe regel op een breed scherm.',
                  multiline: true,
                  validation: { isRequired: true },
                }),
                intro: fields.text({ label: 'Inleiding', multiline: true }),
                ctaLabel: fields.text({ label: 'Tekst op de knop' }),
                ctaHref: fields.text({ label: 'Link van de knop' }),
                photos: fields.array(photoField('Foto'), {
                  label: 'Foto\u2019s',
                  description: 'Precies vier. Ze komen in deze volgorde groot in beeld.',
                  itemLabel: (props) => props.fields.alt.value || 'Foto',
                  validation: { length: { min: 4, max: 4 } },
                }),
              }),
            },
            pageHeader: {
              label: 'Paginatitel',
              schema: fields.object({
                title: fields.text({ label: 'Titel (H1)', validation: { isRequired: true } }),
                intro: fields.text({ label: 'Inleiding', multiline: true }),
                parent: fields.object(linkFields, {
                  label: 'Bovenliggende pagina',
                  description: 'Link terug, boven de titel. Leeg laten als die er niet is.',
                }),
                photo: photoField('Foto (optioneel)'),
              }),
            },
            services: {
              label: 'Diensten',
              schema: fields.object({
                label: fields.text({ label: 'Woord naast de kop (optioneel)' }),
                heading: fields.text({ label: 'Kop' }),
                intro: fields.text({
                  label: 'Inleiding',
                  description: 'De diensten zelf staan bij Instellingen > Diensten.',
                  multiline: true,
                }),
              }),
            },
            clientGroups: {
              label: 'Voor wie',
              schema: fields.object({
                heading: fields.text({ label: 'Kop' }),
                intro: fields.text({ label: 'Inleiding', multiline: true }),
                items: fields.array(
                  fields.object({
                    title: fields.text({ label: 'Opdrachtgever' }),
                    text: fields.text({ label: 'Tekst', multiline: true }),
                    links: fields.array(fields.object(linkFields), {
                      label: 'Links naar diensten',
                      itemLabel: (props) => props.fields.label.value || 'Link',
                    }),
                    photo: photoField('Foto'),
                  }),
                  { label: 'Opdrachtgevers', itemLabel: (props) => props.fields.title.value || 'Opdrachtgever' }
                ),
              }),
            },
            about: {
              label: 'Over ons en het team',
              schema: fields.object({
                since: fields.text({ label: 'Regel boven de kop', description: 'Bijvoorbeeld sinds wanneer en waar.' }),
                heading: fields.text({ label: 'Kop' }),
                body: fields.text({ label: 'Tekst', description: `Elke alinea wordt een kolom. ${markdownHint}`, multiline: true }),
                link: fields.object(linkFields, { label: 'Link naar meer informatie' }),
                photo: photoField('Foto op de achtergrond'),
                teamHeading: fields.text({ label: 'Kop boven de teamfoto\u2019s' }),
              }),
            },
            certifications: {
              label: 'Keurmerken en registers',
              schema: fields.object({
                heading: fields.text({ label: 'Kop' }),
                intro: fields.text({
                  label: 'Tekst',
                  description: 'De logo\u2019s staan bij Instellingen > Keurmerken.',
                  multiline: true,
                }),
              }),
            },
            listings: {
              label: 'Actueel aanbod',
              schema: fields.object({
                heading: fields.text({ label: 'Kop' }),
                intro: fields.text({ label: 'Inleiding', multiline: true }),
              }),
            },
            jobs: {
              label: 'Werken bij',
              schema: fields.object({
                heading: fields.text({ label: 'Kop' }),
                intro: fields.text({
                  label: 'Inleiding',
                  description: 'De functies staan bij Instellingen > Vacatures.',
                  multiline: true,
                }),
                link: fields.object(linkFields, { label: 'Link naar meer informatie' }),
                photo: photoField('Foto (optioneel)'),
              }),
            },
            contact: {
              label: 'Contact met formulier',
              schema: fields.object({
                heading: fields.text({ label: 'Kop' }),
                intro: fields.text({ label: 'Inleiding', multiline: true }),
              }),
            },
            people: {
              label: 'Contactpersonen',
              schema: fields.object({
                heading: fields.text({ label: 'Kop' }),
                intro: fields.text({ label: 'Inleiding', multiline: true }),
                members: fields.multiRelationship({
                  label: 'Medewerkers',
                  description: 'Leeg laten om het hele team te tonen.',
                  collection: 'team',
                }),
              }),
            },
            text: {
              label: 'Tekst',
              schema: fields.object({
                heading: fields.text({ label: 'Kop (H2)' }),
                anchor: fields.text({
                  label: 'Anker',
                  description: 'Optioneel. Maakt een link als /pagina/#anker mogelijk.',
                }),
                body: fields.text({ label: 'Tekst', description: markdownHint, multiline: true }),
              }),
            },
          },
          {
            label: 'Secties',
            description: 'De pagina bestaat uit deze blokken, van boven naar beneden.',
          }
        ),
      },
    }),
    team: collection({
      label: 'Team',
      slugField: 'slug',
      path: 'src/content/team/*',
      format: { data: 'json' },
      schema: {
        slug: fields.slug({ name: { label: 'Naam in de link' } }),
        name: fields.text({ label: 'Naam', validation: { isRequired: true } }),
        formalName: fields.text({ label: 'Naam met titels', description: 'Bijvoorbeeld: ing. R. Vos RT' }),
        phone: fields.text({ label: 'Telefoon' }),
        email: fields.text({ label: 'E-mail' }),
        linkedin: fields.url({ label: 'LinkedIn' }),
        order: fields.integer({ label: 'Volgorde', defaultValue: 100 }),
        photo: fields.image({
          label: 'Portret',
          description: 'Vierkant, minimaal 600 bij 600 pixels.',
          directory: 'src/assets/images/team',
          publicPath: '/src/assets/images/team/',
        }),
      },
    }),
    aanbod: collection({
      label: 'Actueel aanbod',
      slugField: 'slug',
      path: 'src/content/aanbod/*',
      format: { data: 'json' },
      schema: {
        slug: fields.slug({ name: { label: 'Naam in de link' } }),
        title: fields.text({ label: 'Titel', validation: { isRequired: true } }),
        status: fields.text({ label: 'Status', description: 'Bijvoorbeeld: Verkocht onder voorbehoud' }),
        summary: fields.text({ label: 'Samenvatting', multiline: true }),
        order: fields.integer({ label: 'Volgorde', defaultValue: 100 }),
        photo: fields.image({
          label: 'Foto',
          directory: 'src/assets/images/aanbod',
          publicPath: '/src/assets/images/aanbod/',
        }),
        photoAlt: fields.text({ label: 'Beschrijving van de foto' }),
        facts: fields.array(
          fields.object({ label: fields.text({ label: 'Kenmerk' }), value: fields.text({ label: 'Waarde' }) }),
          { label: 'Kenmerken', itemLabel: (props) => props.fields.label.value || 'Kenmerk' }
        ),
        body: fields.text({ label: 'Tekst', description: markdownHint, multiline: true }),
        contact: fields.relationship({ label: 'Contactpersoon', collection: 'team' }),
      },
    }),
  },
  singletons: {
    siteSettings: singleton({
      label: 'Bedrijfsgegevens',
      path: 'src/content/settings/site',
      format: { data: 'json' },
      schema: {
        agencyName: fields.text({ label: 'Naam', defaultValue: 'De Lorijn raadgevers' }),
        tagline: fields.text({ label: 'Ondertitel' }),
        contactEmail: fields.text({ label: 'E-mail', defaultValue: 'raadgevers@delorijn.nl' }),
        contactPhone: fields.text({ label: 'Telefoon', defaultValue: '026-3037303' }),
        location: fields.text({ label: 'Plaats', defaultValue: 'Heteren' }),
        street: fields.text({ label: 'Straat en nummer' }),
        postalCode: fields.text({ label: 'Postcode' }),
        foundingYear: fields.text({ label: 'Opgericht in' }),
        kvk: fields.text({ label: 'KvK-nummer' }),
        vat: fields.text({ label: 'BTW-nummer' }),
        logo: fields.text({ label: 'Logo voor zoekmachines', description: 'Pad in public, bijvoorbeeld /logo.png.' }),
        siteDescription: fields.text({
          label: 'Site Description',
          description: 'One or two sentences about the business. Used in llms.txt and Organization structured data.',
          multiline: true,
        }),
        defaultOgImage: fields.text({
          label: 'Default Social Share Image',
          description: 'Path or URL of a 1200×630 image used when a page has none, e.g. /og-image.png.',
        }),
        socialProfiles: fields.array(fields.url({ label: 'Profile URL' }), {
          label: 'Social Profiles',
          description: 'LinkedIn, Instagram, etc. Output as Organization sameAs links.',
          itemLabel: (props) => props.value || 'Profile',
        }),
      },
    }),
    redirects: singleton({
      label: 'Redirects',
      path: 'src/content/settings/redirects',
      format: { data: 'json' },
      schema: {
        rules: fields.array(
          fields.object({
            from: fields.text({
              label: 'From path',
              description: 'Old path starting with /, e.g. /old-services. Supports [param] and [...rest] patterns.',
              validation: { isRequired: true, pattern: { regex: /^\//, message: 'Must start with /' } },
            }),
            to: fields.text({
              label: 'To path or URL',
              description: 'New path (/services) or full URL.',
              validation: { isRequired: true },
            }),
            permanent: fields.checkbox({
              label: 'Permanent (301)',
              description: 'Uncheck for a temporary 302 redirect.',
              defaultValue: true,
            }),
          }),
          {
            label: 'Redirect rules',
            description: 'Applied on the next build/deploy.',
            itemLabel: (props) => `${props.fields.from.value || '?'} → ${props.fields.to.value || '?'}`,
          }
        ),
      },
    }),
    navigation: singleton({
      label: 'Menu en voettekst',
      path: 'src/content/settings/navigation',
      format: { data: 'json' },
      schema: {
        links: fields.array(
          fields.object({
            label: fields.text({ label: 'Label' }),
            href: fields.text({ label: 'URL Path' }),
          }),
          {
            label: 'Header Links',
            itemLabel: (props) => props.fields.label.value || 'Link',
          }
        ),
        ctaButton: fields.object(
          {
            label: fields.text({ label: 'Tekst op de knop', defaultValue: 'Stel uw vraag' }),
            href: fields.text({ label: 'Link van de knop', defaultValue: '/contact/' }),
          },
          { label: 'Header CTA Button' }
        ),
        footerPhoto: fields.pathReference({
          label: 'Voettekst: foto in de vorm van het logo',
          description: 'Bijna vierkant, minstens 665 pixels breed.',
          pattern: 'src/assets/images/{regio,kantoor}/*',
        }),
        footerPeople: fields.multiRelationship({
          label: 'Voettekst: gezichten',
          description: 'Een paar medewerkers met een foto.',
          collection: 'team',
        }),
        footerHeading: fields.text({
          label: 'Voettekst: zin boven de link naar het formulier',
          description: 'Noemt deze zin een aantal medewerkers, pas het dan aan als het team verandert.',
        }),
        footerNotice: fields.text({
          label: 'Footer Copyright & Notice',
          defaultValue: 'De Lorijn raadgevers',
        }),
      },
    }),
    services: singleton({
      label: 'Diensten',
      path: 'src/content/settings/services',
      format: { data: 'json' },
      schema: {
        groups: fields.array(
          fields.object({
            title: fields.text({ label: 'Groep' }),
            photo: photoField('Foto'),
            items: fields.array(
              fields.object({
                title: fields.text({ label: 'Dienst' }),
                summary: fields.text({ label: 'Uitleg in een of twee zinnen', multiline: true }),
                href: fields.text({ label: 'Link naar de pagina' }),
              }),
              { label: 'Diensten', itemLabel: (props) => props.fields.title.value || 'Dienst' }
            ),
          }),
          { label: 'Groepen', itemLabel: (props) => props.fields.title.value || 'Groep' }
        ),
        extraIntro: fields.text({ label: 'Regel onder de diensten' }),
        extra: fields.array(fields.object(linkFields), {
          label: 'Overige expertise',
          itemLabel: (props) => props.fields.label.value || 'Link',
        }),
      },
    }),
    certifications: singleton({
      label: 'Keurmerken',
      path: 'src/content/settings/certifications',
      format: { data: 'json' },
      schema: {
        items: fields.array(
          fields.object({
            name: fields.text({ label: 'Naam' }),
            href: fields.url({ label: 'Website' }),
            logo: fields.pathReference({ label: 'Logo', pattern: 'src/assets/images/keurmerken/*' }),
          }),
          { label: 'Keurmerken', itemLabel: (props) => props.fields.name.value || 'Keurmerk' }
        ),
      },
    }),
    vacancies: singleton({
      label: 'Vacatures',
      path: 'src/content/settings/vacancies',
      format: { data: 'json' },
      schema: {
        items: fields.array(fields.text({ label: 'Functie' }), {
          label: 'Functies',
          itemLabel: (props) => props.value || 'Functie',
        }),
        note: fields.text({ label: 'Regel onder de functies', multiline: true }),
      },
    }),
  },
});
