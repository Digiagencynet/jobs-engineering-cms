'use strict';

// Grants the Public role read access (find, findOne) to Page, Sub-service and Project Detail, so the Astro site
// can fetch them without a token, and moves "site" to the top of their edit/list layouts.
//
//   node scripts/enable-public-pages.js

const { compileStrapi, createStrapi } = require('@strapi/strapi');

const UIDS = ['api::page.page', 'api::sub-service.sub-service', 'api::project-detail.project-detail', 'api::article.article'];

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';

  try {
    const publicRole = await app.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });

    for (const uid of UIDS) {
      for (const action of ['find', 'findOne']) {
        const actionId = `${uid}.${action}`;
        const existing = await app.query('plugin::users-permissions.permission').findOne({
          where: { action: actionId, role: publicRole.id },
        });
        if (!existing) {
          await app.query('plugin::users-permissions.permission').create({ data: { action: actionId, role: publicRole.id } });
          console.log(`granted: ${actionId}`);
        } else {
          console.log(`already granted: ${actionId}`);
        }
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
        console.log(`reordered "site" to top for ${uid}`);
      }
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
