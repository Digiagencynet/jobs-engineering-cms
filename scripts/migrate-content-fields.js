'use strict';

// Moves the JSON fields editors had to edit by hand into the normal Strapi form fields:
//   - Sub-service and Page: `content` -> section components (the old JSON stays, hidden)
//   - Service: breadcrumb and footer JSON -> components
//   - lists (dropdown options, tags) -> one item per line
// The source is what is stored in Strapi, so edits made in the admin are kept. Entries that
// already use the new fields are skipped, so it is safe to run again.
//
//   node scripts/migrate-content-fields.js

const { compileStrapi, createStrapi } = require('@strapi/strapi');
const fields = require('./lib/content-fields');

const isEmpty = (v) => v === null || v === undefined || (Array.isArray(v) && v.length === 0);

// Lists on components: moved row by row, which covers draft and published rows alike.
async function migrateLists(app) {
  const LISTS = { 'shared.brief-field': 'options', 'shared.project': 'tags', 'shared.service-card': 'tags' };
  for (const [uid, field] of Object.entries(LISTS)) {
    let count = 0;
    for (const row of await app.db.query(uid).findMany()) {
      if (!Array.isArray(row[field]) || row[`${field}Lines`]) continue;
      await app.db.query(uid).update({
        where: { id: row.id },
        data: { [`${field}Lines`]: fields.toLines(row[field]), [field]: null },
      });
      count++;
    }
    console.log(`${uid}.${field}: ${count} moved`);
  }
}

// Writes the new fields on one locale of a document. Publishes only when the published
// version had no unpublished changes waiting.
async function save(docs, documentId, locale, data) {
  const draft = await docs.findOne({ documentId, locale, status: 'draft' });
  const published = await docs.findOne({ documentId, locale, status: 'published' });
  const pending = published && new Date(draft.updatedAt) - new Date(published.updatedAt) > 2000;
  const publish = published && !pending;
  await docs.update({ documentId, locale, data, ...(publish && { status: 'published' }) });
  if (pending) console.warn('    has unpublished changes: saved to the draft only, publish it in the admin');
}

async function migrateType(app, uid, label, build) {
  const docs = app.documents(uid);
  const { attributes } = app.contentTypes[uid];
  const populate = Object.keys(attributes).filter((k) => attributes[k].type === 'component');
  for (const locale of ['id', 'en']) {
    for (const entry of await docs.findMany({ locale, status: 'draft', populate })) {
      const data = await build(entry);
      if (!data) continue;
      console.log(`  ${locale} ${label(entry)}`);
      await save(docs, entry.documentId, locale, data);
    }
  }
}

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    const upload = fields.createUploader(app);
    await migrateLists(app);

    console.log('About');
    await migrateType(app, 'api::about.about', (e) => e.site, (e) =>
      Array.isArray(e.valuesTags) && !e.valuesTagsLines
        ? { valuesTagsLines: fields.toLines(e.valuesTags), valuesTags: null }
        : null
    );

    console.log('Services');
    await migrateType(app, 'api::service.service', (e) => e.slug, async (e) => {
      const breadcrumb =
        isEmpty(e.heroBreadcrumbLinks) && Array.isArray(e.heroBreadcrumb) && e.heroBreadcrumb.length
          ? e.heroBreadcrumb
          : null;
      const footer = !e.footerSection && e.footer ? e.footer : null;
      if (!breadcrumb && !footer) return null;
      const extra = await fields.serviceExtraFields(app, upload, { breadcrumb, footer });
      return {
        ...(breadcrumb && { heroBreadcrumbLinks: extra.heroBreadcrumbLinks, heroBreadcrumb: null }),
        ...(footer && { footerSection: extra.footerSection, footer: null }),
      };
    });

    console.log('Sub-services');
    await migrateType(app, 'api::sub-service.sub-service', (e) => `${e.parent}/${e.slug}`, (e) =>
      e.content && !e.hero ? fields.subServiceFields(app, upload, e.content) : null
    );

    console.log('Pages');
    await migrateType(app, 'api::page.page', (e) => e.key, (e) => {
      const prefix = fields.PAGE_PREFIX[e.key];
      const filled = Object.keys(e).some(
        (k) => k.startsWith(prefix) && /^[A-Z]/.test(k.slice(prefix.length)) && !isEmpty(e[k])
      );
      return e.content && !filled ? fields.pageFields(app, upload, e.key, e.content) : null;
    });
    console.log('Done.');
  } finally {
    await app.destroy();
  }
}

main()
  .then(() => process.exit(0))
  .catch((err) => {
    console.error(err.message, err.details ? JSON.stringify(err.details).slice(0, 2000) : '');
    process.exit(1);
  });
