'use strict';

const { compileStrapi, createStrapi } = require('@strapi/strapi');

const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

const enHero = {
  heroTitle: 'Contact Us',
  heroDescription: "Have a project in mind? Reach out and our engineering team will follow up within one business day.",
};

const idHero = {
  heroTitle: 'Hubungi Kami',
  heroDescription: 'Punya proyek yang ingin didiskusikan? Hubungi kami dan tim rekayasa kami akan merespons dalam satu hari kerja.',
};

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    const entry = await app.documents('api::contact.contact').findFirst({ locale: 'en', filters: { site: SITE } });
    if (!entry) {
      console.log('no contact entry found');
      return;
    }

    await app.documents('api::contact.contact').update({ documentId: entry.documentId, locale: 'en', data: enHero });
    await app.documents('api::contact.contact').update({ documentId: entry.documentId, locale: 'id', data: idHero });
    await app.documents('api::contact.contact').publish({ documentId: entry.documentId, locale: 'en' });
    await app.documents('api::contact.contact').publish({ documentId: entry.documentId, locale: 'id' });

    console.log('contact hero fields backfilled + published');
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
