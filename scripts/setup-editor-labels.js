'use strict';

// Makes the edit screens readable for non-technical editors: clear field labels, short help
// texts, titled accordion rows and fields in the order they appear on the website. The wording
// lives in src/admin/field-labels.mjs; the edit view switches it between English and
// Indonesian (src/admin/app.tsx). Only the admin layout is changed, never content. It replaces
// label or layout changes made by hand under "Configure the view".
//
//   node scripts/setup-editor-labels.js

const { compileStrapi, createStrapi } = require('@strapi/strapi');

// Which field titles a row of a repeatable list, in order of preference
const ROW_TITLE = ['title', 'question', 'label', 'name', 'city', 'platform', 'heading', 'text', 'code', 'paragraph'];

const SEO_PAIRS = ['metaTitle', 'metaDescription', 'metaKeywords', 'canonicalUrl', 'ogTitle', 'ogDescription'];

// Short fields sit two to a row; everything else takes the full width.
function sizeFor(attribute, name) {
  if (SEO_PAIRS.includes(name)) return 6;
  return ['string', 'email', 'enumeration', 'integer', 'boolean'].includes(attribute.type) ? 6 : 12;
}

function layoutFor(attributes, fields) {
  const rows = [];
  let row = [];
  let used = 0;
  for (const name of fields) {
    const size = sizeFor(attributes[name], name);
    if (used + size > 12) {
      rows.push(row);
      row = [];
      used = 0;
    }
    row.push({ name, size });
    used += size;
  }
  if (row.length) rows.push(row);
  return rows;
}

async function configure(app, model, storeKey, { labelFor, hintFor }) {
  const store = app.store({ type: 'plugin', name: 'content_manager', key: storeKey });
  const config = await store.get();
  if (!config) return false;

  const { attributes } = model;
  const fields = config.layouts.edit.flat().map((cell) => cell.name);
  // Schema order, restricted to the fields the content manager knows and shows.
  const visible = Object.keys(attributes).filter(
    (name) => attributes[name].visible !== false && (fields.includes(name) || config.metadatas[name])
  );

  for (const name of visible) {
    const meta = config.metadatas[name];
    if (!meta) continue;
    meta.edit = { ...meta.edit, label: labelFor(name), description: hintFor(name) };
    meta.list = { ...meta.list, label: labelFor(name) };
  }

  config.layouts.edit = layoutFor(attributes, visible);
  config.layouts.list = config.layouts.list.filter((name) => attributes[name]?.visible !== false);

  const rowTitle = ROW_TITLE.find((name) => attributes[name] && attributes[name].visible !== false);
  if (rowTitle && model.modelType === 'component') config.settings.mainField = rowTitle;

  await store.set({ value: config });
  return true;
}

async function main() {
  const wording = await import('../src/admin/field-labels.mjs');
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    // Creates the stored configuration for content types and components that have none yet.
    const manager = app.plugin('content-manager');
    await manager.service('content-types').syncConfigurations();
    await manager.service('components').syncConfigurations();

    let count = 0;
    const missing = [];
    const targets = [
      ...Object.entries(app.contentTypes)
        .filter(([uid]) => uid.startsWith('api::'))
        .map(([uid, model]) => [uid, model, `configuration_content_types::${uid}`]),
      ...Object.entries(app.components).map(([uid, model]) => [uid, model, `configuration_components::${uid}`]),
    ];
    for (const [uid, model, key] of targets) {
      if (await configure(app, model, key, wording)) count++;
      else missing.push(uid);
    }
    console.log(`Configured ${count} edit screens.`);
    if (missing.length) console.warn(`No stored configuration for: ${missing.join(', ')}`);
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
