'use strict';

const { compileStrapi, createStrapi } = require('@strapi/strapi');

const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    for (const locale of ['en', 'id']) {
      const entries = await app.documents('api::service.service').findMany({ locale, fields: ['documentId'] });
      for (const entry of entries) {
        await app.documents('api::service.service').update({
          documentId: entry.documentId,
          locale,
          data: { site: SITE },
        });
        await app.documents('api::service.service').publish({ documentId: entry.documentId, locale });
      }
      console.log(`backfilled site="${SITE}" on ${entries.length} service entries (${locale})`);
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
