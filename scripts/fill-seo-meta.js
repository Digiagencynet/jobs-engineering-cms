'use strict';

// Fills EMPTY metaTitle / metaDescription / metaKeywords on existing Home, About, Service,
// Sub-service and Page entries from the Astro content JSON. Values already set in Strapi are
// kept, and no other field is written. Updated entries are published.
//
//   node scripts/fill-seo-meta.js            (SEED_SITE_SLUG=jakarta by default)

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const CONTENT_DIR = path.join(__dirname, '..', '..', 'jobs-engineering', 'src', 'data', 'content');
const SITE = process.env.SEED_SITE_SLUG || 'jakarta';
const FIELDS = ['metaTitle', 'metaDescription', 'metaKeywords'];
const PAGE_FILES = {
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
};

// Same wording as buildFallbackService in the Astro site (src/lib/services.js).
const serviceKeywords = (locale, name) =>
  `${name}, JOBS Engineering, ${locale === 'id' ? 'konsultan engineering Indonesia' : 'engineering consultant Indonesia'}`;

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
        const entries = await docs.findMany({ locale, filters: { site: SITE } });
        for (const entry of entries) {
          const key = keyOf(entry);
          // Service entries without their own JSON file get keywords built from their name.
          const seo =
            localSeo(locale, key) ||
            (uid === 'api::service.service' && entry.name ? { metaKeywords: serviceKeywords(locale, entry.name) } : null);
          const data = {};
          for (const f of FIELDS) if (!entry[f] && seo?.[f]) data[f] = seo[f];
          if (Object.keys(data).length) {
            await docs.update({ documentId: entry.documentId, locale, data, status: 'published' });
            console.log(`filled ${locale} ${key}: ${Object.keys(data).join(', ')}`);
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
