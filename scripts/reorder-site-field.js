'use strict';

const { compileStrapi, createStrapi } = require('@strapi/strapi');

const TARGETS = ['api::service.service', 'api::home.home'];

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    for (const uid of TARGETS) {
      const store = app.store({ type: 'plugin', name: 'content_manager', key: `configuration_content_types::${uid}` });
      const config = await store.get();
      if (!config) {
        console.log(`no stored config for ${uid} — skipping`);
        continue;
      }

      // list layout: move "site" to front
      config.layouts.list = [
        'site',
        ...config.layouts.list.filter((f) => f !== 'site'),
      ];

      // edit layout: remove any existing "site" row/cell, then prepend its own full-width row
      config.layouts.edit = config.layouts.edit
        .map((row) => row.filter((cell) => cell.name !== 'site'))
        .filter((row) => row.length > 0);
      config.layouts.edit.unshift([{ name: 'site', size: 6 }]);

      await store.set({ value: config });
      console.log(`reordered "site" to top for ${uid}`);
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
