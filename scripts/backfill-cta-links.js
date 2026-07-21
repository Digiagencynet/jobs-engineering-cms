'use strict';

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const ASTRO_ROOT = path.join(__dirname, '..', '..', 'jobs-engineering');
const CONTENT_DIR = path.join(ASTRO_ROOT, 'src', 'data', 'content');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, relPath), 'utf8'));
}

const enHome = readJson('en/home.json');
const idHome = readJson('id/home.json');
const enDetail = readJson('en/services/civil-structural.json');
const idDetail = readJson('id/services/sipil-struktur.json');

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    const homeEntry = await app.documents('api::home.home').findFirst({ locale: 'en' });
    if (homeEntry) {
      await app.documents('api::home.home').update({
        documentId: homeEntry.documentId,
        locale: 'en',
        data: { ctaLinkText: enHome.cta?.cta?.text, ctaLinkUrl: enHome.cta?.cta?.url },
      });
      await app.documents('api::home.home').update({
        documentId: homeEntry.documentId,
        locale: 'id',
        data: { ctaLinkText: idHome.cta?.cta?.text, ctaLinkUrl: idHome.cta?.cta?.url },
      });
      console.log('home-page cta link backfilled');
    }

    const serviceEntry = await app.documents('api::service.service').findFirst({
      locale: 'en',
      filters: { slug: 'civil-structural' },
    });
    if (serviceEntry) {
      await app.documents('api::service.service').update({
        documentId: serviceEntry.documentId,
        locale: 'en',
        data: { ctaLinkText: enDetail.cta?.cta?.text, ctaLinkUrl: enDetail.cta?.cta?.url },
      });
      await app.documents('api::service.service').update({
        documentId: serviceEntry.documentId,
        locale: 'id',
        data: { ctaLinkText: idDetail.cta?.cta?.text, ctaLinkUrl: idDetail.cta?.cta?.url },
      });
      console.log('civil-structural service cta link backfilled');
    }

    // publish both so the update is live, not just draft
    if (homeEntry) {
      await app.documents('api::home.home').publish({ documentId: homeEntry.documentId, locale: 'en' });
      await app.documents('api::home.home').publish({ documentId: homeEntry.documentId, locale: 'id' });
    }
    if (serviceEntry) {
      await app.documents('api::service.service').publish({ documentId: serviceEntry.documentId, locale: 'en' });
      await app.documents('api::service.service').publish({ documentId: serviceEntry.documentId, locale: 'id' });
    }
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
