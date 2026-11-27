import type { Core } from '@strapi/strapi';

// Populates every component and image of a content type, however deep, so the Astro site
// does not have to list them in its query.
export function deepPopulate(strapi: Core.Strapi, uid: string): Record<string, unknown> {
  const model = (strapi.contentTypes as any)[uid] || (strapi.components as any)[uid];
  const populate: Record<string, unknown> = {};
  for (const [name, attribute] of Object.entries<any>(model.attributes)) {
    if (attribute.type === 'media') populate[name] = true;
    if (attribute.type === 'component') {
      const nested = deepPopulate(strapi, attribute.component);
      populate[name] = Object.keys(nested).length ? { populate: nested } : true;
    }
  }
  return populate;
}
