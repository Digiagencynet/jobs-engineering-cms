import { factories } from '@strapi/strapi';

const UID = 'api::contact-message.contact-message';

// Accepted text fields and their maximum length
const FIELDS: Record<string, number> = {
  name: 120,
  email: 200,
  phone: 40,
  company: 160,
  location: 160,
  discipline: 120,
  industry: 120,
  scale: 60,
  message: 5000,
  details: 2000,
  page: 200,
  language: 5,
  site: 40,
};

// Flood limit for the whole site; a real visitor never comes close
const MAX_PER_10_MINUTES = 30;

export default factories.createCoreController(UID, ({ strapi }) => ({
  async submit(ctx) {
    const body = (ctx.request.body || {}) as Record<string, unknown>;

    // Hidden field that only bots fill in: answer as usual, store nothing.
    if (body.website) return (ctx.body = { ok: true });

    const data: Record<string, string> = {};
    for (const [field, max] of Object.entries(FIELDS)) {
      const value = body[field];
      if (typeof value === 'string' && value.trim()) data[field] = value.trim().slice(0, max);
    }

    const source = body.source === 'contact' || body.source === 'brief' ? body.source : null;
    if (!source) return ctx.badRequest('Unknown form');
    if (data.email && !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(data.email)) return ctx.badRequest('Invalid email');
    if (source === 'contact' && !(data.name && data.email && data.message)) {
      return ctx.badRequest('Name, email and message are required');
    }
    if (source === 'brief' && !(data.details || data.message)) return ctx.badRequest('Empty brief');

    const since = new Date(Date.now() - 10 * 60 * 1000);
    const recent = await strapi.db.query(UID).count({ where: { createdAt: { $gt: since } } });
    if (recent >= MAX_PER_10_MINUTES) return (ctx.status = 429);

    await strapi.documents(UID).create({ data: { ...data, source } as any });
    ctx.body = { ok: true };
  },
}));
