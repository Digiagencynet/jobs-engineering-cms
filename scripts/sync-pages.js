'use strict';

// Copies the JSON-only pages of the Astro site into Strapi:
//   - Page (api::page.page): contact, projects, privacy, terms, error-404, error-500, maintenance
//   - Sub-service (api::sub-service.sub-service): every file in subservices/<parent>/<slug>.json
//   - Project Detail (api::project-detail.project-detail): every file in project-details/
//   - Article (api::article.article): the "articles" list of insights.json
// Source of truth: ../jobs-engineering/src/data/content/{id,en}/...
// id and en of the same page are stored as two locales of one document.
// Existing entries are updated (every section is REPLACED, including edits made in the admin),
// missing ones are created and published.
//
//   node scripts/sync-pages.js                (SEED_SITE_SLUG=jakarta by default)
//   node scripts/sync-pages.js pages          (only Page entries)
//   node scripts/sync-pages.js pages projects (only the Page with this key)
//   node scripts/sync-pages.js sub-services   (only Sub-service entries)
//   node scripts/sync-pages.js articles       (only Article entries)
//   node scripts/sync-pages.js project-details (only Project Detail entries)

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');
const fields = require('./lib/content-fields');

const ASTRO_ROOT = path.join(__dirname, '..', '..', 'jobs-engineering');
const CONTENT_DIR = path.join(ASTRO_ROOT, 'src', 'data', 'content');
const SITE = process.env.SEED_SITE_SLUG || 'jakarta';
const ONLY = process.argv[2];
const ONLY_KEY = process.argv[3]; // optional: only this Page key, e.g. `pages projects`

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, rel), 'utf8'));

// key -> local file (same name in id and en)
const PAGES = {
  contact: 'contact-page.json',
  projects: 'projects.json',
  insights: 'insights.json',
  privacy: 'legal/privacy.json',
  terms: 'legal/terms.json',
  'error-404': 'error.json',
  'error-500': 'error-500.json',
  maintenance: 'maintenance.json',
};

const PARENTS = [{ id: 'sipil-struktur', en: 'civil-structural' }, { id: 'marine-lepas-pantai', en: 'marine-offshore' }];

// id/en slug pairs, read from the Astro site so there is one list to maintain.
function subSlugPairs() {
  const src = fs.readFileSync(path.join(ASTRO_ROOT, 'src', 'lib', 'alternates.js'), 'utf8');
  return [...src.matchAll(/\{\s*id:\s*'([^']+)',\s*en:\s*'([^']+)'\s*\}/g)].map((m) => ({ id: m[1], en: m[2] }));
}

// Split a local page JSON into meta fields and the page content.
function split(json, extra = {}) {
  const { seo = {}, template, ...content } = json;
  return {
    data: {
      metaTitle: seo.metaTitle || null,
      metaDescription: seo.metaDescription || null,
      metaKeywords: seo.metaKeywords || null,
      ...extra,
    },
    content,
    template,
  };
}

const firstLine = (s) => String(s || '').split('\n').join(' ').trim();

async function upsert(docs, label, filtersFor, localeData) {
  let documentId = null;
  for (const [locale, data] of localeData) {
    const found = await docs.findMany({ locale, filters: filtersFor(locale), limit: 1 });
    if (found.length) {
      documentId = found[0].documentId;
      await docs.update({ documentId, locale, data, status: 'published' });
      console.log(`  updated ${locale} ${label}`);
    } else if (documentId) {
      await docs.update({ documentId, locale, data, status: 'published' });
      console.log(`  added ${locale} locale to ${label}`);
    } else {
      const created = await docs.create({ locale, data, status: 'published' });
      documentId = created.documentId;
      console.log(`  created ${locale} ${label}`);
    }
  }
}

async function syncPages(app, upload) {
  console.log(`Pages (site ${SITE})`);
  const docs = app.documents('api::page.page');
  for (const [key, file] of Object.entries(PAGES)) {
    if (ONLY_KEY && key !== ONLY_KEY) continue;
    const localeData = [];
    for (const locale of ['id', 'en']) {
      const json = readJson(`${locale}/${file}`);
      const title = firstLine(json.title || json.hero?.title || json.seo?.metaTitle || key);
      const { data, content } = split(json);
      // Articles are their own entries, see syncArticles.
      if (key === 'insights') delete content.articles;
      const sections = await fields.pageFields(app, upload, key, content);
      localeData.push([locale, { ...data, ...sections, site: SITE, key, title }]);
    }
    // key is not localized, so the en locale is found through the id document.
    await upsert(docs, `page ${key}`, () => ({ site: SITE, key }), localeData);
  }
}

async function syncSubServices(app, upload) {
  console.log(`Sub-services (site ${SITE})`);
  const docs = app.documents('api::sub-service.sub-service');
  const pairs = subSlugPairs();
  for (const parent of PARENTS) {
    const dir = path.join(CONTENT_DIR, 'id', 'subservices', parent.id);
    if (!fs.existsSync(dir)) continue;
    for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
      const idSlug = file.replace(/\.json$/, '');
      const pair = pairs.find((p) => p.id === idSlug);
      if (!pair) {
        console.warn(`  [skip] ${parent.id}/${idSlug}: no en pair in alternates.js`);
        continue;
      }
      const slugs = { id: { parent: parent.id, slug: idSlug }, en: { parent: parent.en, slug: pair.en } };
      const localeData = [];
      for (const locale of ['id', 'en']) {
        const rel = `${locale}/subservices/${slugs[locale].parent}/${slugs[locale].slug}.json`;
        if (!fs.existsSync(path.join(CONTENT_DIR, rel))) {
          console.warn(`  [skip ${locale}] missing ${rel}`);
          continue;
        }
        const json = readJson(rel);
        const { data, content, template } = split(json, {
          site: SITE,
          parent: slugs[locale].parent,
          slug: slugs[locale].slug,
          name: firstLine(json.hero?.title || slugs[locale].slug),
        });
        const sections = await fields.subServiceFields(app, upload, content);
        localeData.push([locale, { ...data, ...sections, template: template || 'default' }]);
      }
      await upsert(docs, `sub-service ${parent.id}/${idSlug}`, (locale) => ({ site: SITE, ...slugs[locale] }), localeData);
    }
  }
}

async function syncProjectDetails(app, upload) {
  console.log(`Project details (site ${SITE})`);
  const docs = app.documents('api::project-detail.project-detail');
  // id and en cards are kept in the same order on the Projects page.
  const [idCards, enCards] = ['id', 'en'].map((locale) => readJson(`${locale}/projects.json`).items);
  const dir = path.join(CONTENT_DIR, 'id', 'project-details');
  for (const file of fs.readdirSync(dir).filter((f) => f.endsWith('.json'))) {
    const idSlug = file.replace(/\.json$/, '');
    const index = idCards.findIndex((p) => p.slug === idSlug);
    if (index === -1) {
      console.warn(`  [skip] ${idSlug}: no card with this slug in id/projects.json`);
      continue;
    }
    const slugs = { id: idSlug, en: enCards[index].slug };
    const localeData = [];
    for (const locale of ['id', 'en']) {
      const rel = `${locale}/project-details/${slugs[locale]}.json`;
      if (!fs.existsSync(path.join(CONTENT_DIR, rel))) {
        console.warn(`  [skip ${locale}] missing ${rel}`);
        continue;
      }
      const json = readJson(rel);
      const { data, content } = split(json, { site: SITE, slug: slugs[locale], name: firstLine(json.title) });
      delete content.title;
      const sections = await fields.projectDetailFields(app, upload, content);
      localeData.push([locale, { ...data, ...sections }]);
    }
    await upsert(docs, `project detail ${idSlug}`, (locale) => ({ site: SITE, slug: slugs[locale] }), localeData);
  }
}

async function syncArticles(app, upload) {
  console.log(`Articles (site ${SITE})`);
  const docs = app.documents('api::article.article');
  const lists = Object.fromEntries(['id', 'en'].map((locale) => [locale, readJson(`${locale}/insights.json`).articles]));
  for (const first of lists.id) {
    // id and en versions of an article share their date and topic.
    const versions = ['id', 'en'].map((locale) => [locale, lists[locale].find((a) => a.date === first.date && a.topic === first.topic)]);
    const slugs = Object.fromEntries(versions.filter(([, a]) => a).map(([locale, a]) => [locale, a.slug]));
    const localeData = [];
    for (const [locale, article] of versions) {
      if (!article) continue;
      const { slug, title, relatedSlugs, seo, ...content } = article;
      const { data } = split({ seo }, { site: SITE, slug, name: title });
      const sections = await fields.articleFields(app, upload, content);
      localeData.push([locale, { ...data, ...sections, relatedSlugsLines: fields.toLines(relatedSlugs) }]);
    }
    await upsert(docs, `article ${first.slug}`, (locale) => ({ site: SITE, slug: slugs[locale] }), localeData);
  }
}

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    const upload = fields.createUploader(app);
    if (!ONLY || ONLY === 'pages') await syncPages(app, upload);
    if (!ONLY || ONLY === 'sub-services') await syncSubServices(app, upload);
    if (!ONLY || ONLY === 'articles') await syncArticles(app, upload);
    if (!ONLY || ONLY === 'project-details') await syncProjectDetails(app, upload);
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
