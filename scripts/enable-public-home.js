'use strict';

const { compileStrapi, createStrapi } = require('@strapi/strapi');

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    const publicRole = await app
      .query('plugin::users-permissions.role')
      .findOne({ where: { type: 'public' } });

    for (const action of ['find', 'findOne']) {
      const actionId = `api::home.home.${action}`;
      const existing = await app.query('plugin::users-permissions.permission').findOne({
        where: { action: actionId, role: publicRole.id },
      });
      if (!existing) {
        await app.query('plugin::users-permissions.permission').create({
          data: { action: actionId, role: publicRole.id },
        });
        console.log(`granted: ${actionId}`);
      } else {
        console.log(`already granted: ${actionId}`);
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
