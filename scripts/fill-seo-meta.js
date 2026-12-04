'use strict';

// Fills EMPTY SEO fields on existing Home, About, Service, Sub-service and Page entries:
// meta title / description / keywords from the Astro content JSON, ogTitle / ogDescription from
// the meta values and ogImage from the hero image. canonicalUrl and jsonLd stay empty (the site
// generates them). Values already set in Strapi are kept, and no other field is written.
// Entries with unpublished changes are saved to the draft only.
//
//   node scripts/fill-seo-meta.js            (SEED_SITE_SLUG=jakarta by default)

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const CONTENT_DIR = path.join(__dirname, '..', '..', 'jobs-engineering', 'src', 'data', 'content');
const SITE = process.env.SEED_SITE_SLUG || 'jakarta';
const FIELDS = ['metaTitle', 'metaDescription', 'metaKeywords'];
const PAGE_FILES = {
  projects: 'projects',
  insights: 'insights',
  contact: 'contact-page',
  privacy: 'legal/privacy',
  terms: 'legal/terms',
  'error-404': 'error',
  'error-500': 'error-500',
  maintenance: 'maintenance',
};

// content type -> local JSON key of an entry
const TYPES = {
  'api::home.home': () => 'home',
  'api::about.about': () => 'about',
  'api::service.service': (e) => `services/${e.slug}`,
  'api::sub-service.sub-service': (e) => `subservices/${e.parent}/${e.slug}`,
  'api::page.page': (e) => PAGE_FILES[e.key],
  // Article meta falls back to its title and excerpt on the site.
  'api::project-detail.project-detail': (e) => `project-details/${e.slug}`,
};

// Same wording as buildFallbackService in the Astro site (src/lib/services.js).
const serviceKeywords = (locale, name) =>
  `${name}, JOBS Engineering, ${locale === 'id' ? 'konsultan engineering Indonesia' : 'engineering consultant Indonesia'}`;

// First picture of the page's hero, used as the default share image.
const heroImage = (entry) => entry.heroImage?.id || entry.hero?.images?.[0]?.upload?.id || entry.hero?.image?.upload?.id;

function populateFor(attributes) {
  return {
    ...(attributes.ogImage && { ogImage: true }),
    ...(attributes.heroImage && { heroImage: true }),
    ...(attributes.hero?.type === 'component' && {
      hero: { populate: { [attributes.hero.component === 'detail.hero' ? 'image' : 'images']: { populate: { upload: true } } } },
    }),
  };
}

function localSeo(locale, key) {
  const file = path.join(CONTENT_DIR, locale, `${key}.json`);
  return key && fs.existsSync(file) ? JSON.parse(fs.readFileSync(file, 'utf8')).seo : null;
}

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    for (const [uid, keyOf] of Object.entries(TYPES)) {
      const docs = app.documents(uid);
      for (const locale of ['id', 'en']) {
        const populate = populateFor(app.contentTypes[uid].attributes);
        const entries = await docs.findMany({ locale, status: 'draft', filters: { site: SITE }, populate });
        for (const entry of entries) {
          const key = keyOf(entry);
          // Service entries without their own JSON file get keywords built from their name.
          const seo =
            localSeo(locale, key) ||
            (uid === 'api::service.service' && entry.name ? { metaKeywords: serviceKeywords(locale, entry.name) } : null);
          const data = {};
          for (const f of FIELDS) if (!entry[f] && seo?.[f]) data[f] = seo[f];
          const title = entry.metaTitle || data.metaTitle;
          const description = entry.metaDescription || data.metaDescription;
          if (!entry.ogTitle && title) data.ogTitle = title;
          if (!entry.ogDescription && description) data.ogDescription = description;
          if (!entry.ogImage && heroImage(entry)) data.ogImage = heroImage(entry);
          if (Object.keys(data).length) {
            const published = await docs.findOne({ documentId: entry.documentId, locale, status: 'published' });
            const pending = !published || new Date(entry.updatedAt) - new Date(published.updatedAt) > 2000;
            await docs.update({ documentId: entry.documentId, locale, data, ...(!pending && { status: 'published' }) });
            console.log(`filled ${locale} ${key}: ${Object.keys(data).join(', ')}${pending ? ' (draft only)' : ''}`);
          }
          const missing = FIELDS.filter((f) => !entry[f] && !data[f]);
          if (missing.length) console.warn(`  [still empty] ${locale} ${key}: ${missing.join(', ')}`);
        }
      }
    }
    console.log('Done.');
  } finally {
    await app.destroy();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err);
    process.exit(1);
  });
