'use strict';

const { compileStrapi, createStrapi } = require('@strapi/strapi');

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    const publicRole = await app.query('plugin::users-permissions.role').findOne({ where: { type: 'public' } });

    for (const action of ['find', 'findOne']) {
      const actionId = `api::contact.contact.${action}`;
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

    const store = app.store({ type: 'plugin', name: 'content_manager', key: 'configuration_content_types::api::contact.contact' });
    const config = await store.get();
    if (config) {
      config.layouts.list = ['site', ...config.layouts.list.filter((f) => f !== 'site')];
      config.layouts.edit = config.layouts.edit
        .map((row) => row.filter((cell) => cell.name !== 'site'))
        .filter((row) => row.length > 0);
      config.layouts.edit.unshift([{ name: 'site', size: 6 }]);
      await store.set({ value: config });
      console.log('reordered "site" to top for api::contact.contact');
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
