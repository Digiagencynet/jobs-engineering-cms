'use strict';

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const CONTENT_DIR = path.join(__dirname, '..', '..', 'jobs-engineering', 'src', 'data', 'content');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, relPath), 'utf8'));
}

const enFooter = readJson('en/footer.json');
const idFooter = readJson('id/footer.json');

const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

function buildFooterData(footer) {
  return {
    brandName: footer.brandName,
    tagline: footer.tagline,
    columns: (footer.columns || []).map((c) => ({
      title: c.title,
      links: (c.links || []).map((l) => ({ name: l.name, href: l.href })),
    })),
    legal: (footer.legal || []).map((l) => ({ name: l.name, href: l.href })),
    copyright: footer.copyright,
    wordmark: footer.wordmark,
  };
}

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    const existing = await app.documents('api::footer.footer').findFirst({ locale: 'en', filters: { site: SITE } });
    if (existing) {
      console.log(`Footer (en, site=${SITE}) already seeded — skipping.`);
      return;
    }

    const created = await app.documents('api::footer.footer').create({
      data: { ...buildFooterData(enFooter), site: SITE },
      locale: 'en',
      status: 'published',
    });

    await app.documents('api::footer.footer').update({
      documentId: created.documentId,
      locale: 'id',
      data: { ...buildFooterData(idFooter), site: SITE },
      status: 'published',
    });

    console.log(`Footer created for site="${SITE}": documentId ${created.documentId} (en + id)`);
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
