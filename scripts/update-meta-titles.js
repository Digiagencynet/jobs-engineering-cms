'use strict';

// Copies `seo.metaTitle` (browser tab / Google headline) from the Astro content JSON into the
// EXISTING Strapi home and service entries. Only the metaTitle field is written; everything
// else in the entries stays as it is.
// Source of truth: ../jobs-engineering/src/data/content/{en,id}/{home.json,services/*.json}
//
//   node scripts/update-meta-titles.js            (SEED_SITE_SLUG=jakarta by default)

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const CONTENT_DIR = path.join(__dirname, '..', '..', 'jobs-engineering', 'src', 'data', 'content');
const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

const readTitle = (rel) => JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, rel), 'utf8')).seo?.metaTitle;

const SERVICES = [
  { locale: 'en', slug: 'civil-structural', file: 'en/services/civil-structural.json' },
  { locale: 'id', slug: 'sipil-struktur', file: 'id/services/sipil-struktur.json' },
  { locale: 'en', slug: 'marine-offshore', file: 'en/services/marine-offshore.json' },
  { locale: 'id', slug: 'marine-lepas-pantai', file: 'id/services/marine-lepas-pantai.json' },
];

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    const home = app.documents('api::home.home');
    const existing = await home.findFirst({ locale: 'en', filters: { site: SITE } });
    if (!existing) {
      console.warn(`[skip] no home entry for site ${SITE}`);
    } else {
      for (const locale of ['en', 'id']) {
        const metaTitle = readTitle(`${locale}/home.json`);
        await home.update({ documentId: existing.documentId, locale, data: { metaTitle }, status: 'published' });
        console.log(`home ${locale}: ${metaTitle}`);
      }
    }

    const services = app.documents('api::service.service');
    for (const t of SERVICES) {
      const found = await services.findMany({ locale: t.locale, filters: { slug: t.slug, site: SITE }, limit: 1 });
      if (!found.length) {
        console.warn(`[skip] no ${t.locale} service with slug "${t.slug}" for site ${SITE}`);
        continue;
      }
      const metaTitle = readTitle(t.file);
      await services.update({ documentId: found[0].documentId, locale: t.locale, data: { metaTitle }, status: 'published' });
      console.log(`service ${t.locale} ${t.slug}: ${metaTitle}`);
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
