'use strict';

// Grants the Public role read access to Analytic Contact and Analytic Seo, creates an empty
// published entry for the site when there is none, and moves "site" to the top of the layouts.
// Never overwrites an existing entry. Tracking IDs and contact data are filled in the admin.
//
//   node scripts/setup-analytics.js            (SEED_SITE_SLUG=jakarta by default)

const { compileStrapi, createStrapi } = require('@strapi/strapi');

const SITE = process.env.SEED_SITE_SLUG || 'jakarta';
const TYPES = {
  'api::analytic-contact.analytic-contact': { businessName: 'JOBS Engineering & Consultancy' },
  'api::analytic-seo.analytic-seo': {},
};

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';

  try {
    const publicRole = await app.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });
    const permissions = app.query('plugin::users-permissions.permission');

    for (const [uid, defaults] of Object.entries(TYPES)) {
      for (const action of ['find', 'findOne']) {
        const actionId = `${uid}.${action}`;
        if (await permissions.findOne({ where: { action: actionId, role: publicRole.id } })) {
          console.log(`already granted: ${actionId}`);
        } else {
          await permissions.create({ data: { action: actionId, role: publicRole.id } });
          console.log(`granted: ${actionId}`);
        }
      }

      const docs = app.documents(uid);
      if (await docs.findFirst({ filters: { site: SITE } })) {
        console.log(`entry exists: ${uid} (${SITE})`);
      } else {
        await docs.create({ data: { site: SITE, ...defaults }, status: 'published' });
        console.log(`created: ${uid} (${SITE})`);
      }

      const store = app.store({ type: 'plugin', name: 'content_manager', key: `configuration_content_types::${uid}` });
      const config = await store.get();
      if (config) {
        config.layouts.list = ['site', ...config.layouts.list.filter((f) => f !== 'site')];
        config.layouts.edit = config.layouts.edit
          .map((row) => row.filter((cell) => cell.name !== 'site'))
          .filter((row) => row.length > 0);
        config.layouts.edit.unshift([{ name: 'site', size: 6 }]);
        await store.set({ value: config });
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
