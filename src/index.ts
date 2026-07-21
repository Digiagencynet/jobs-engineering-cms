import type { Core } from '@strapi/strapi';

export default {
  register(/* { strapi }: { strapi: Core.Strapi } */) {},

  async bootstrap({ strapi }: { strapi: Core.Strapi }) {
    const existing = await strapi.plugin('i18n').service('locales').find();
    if (!existing.some((l: { code: string }) => l.code === 'id')) {
      await strapi.plugin('i18n').service('locales').create({
        code: 'id',
        name: 'Indonesian (id)',
        isDefault: false,
      });
    }
  },
};
