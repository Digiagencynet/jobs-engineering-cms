'use strict';

// Converts the page JSON of the Astro site into the Strapi form fields (components).
// The reverse direction lives in jobs-engineering/src/lib/fields.js.

const fs = require('fs');
const path = require('path');

const PUBLIC_DIR = path.join(__dirname, '..', '..', '..', 'jobs-engineering', 'public');
const MIME = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };

// JSON key -> Strapi field name (reserved or unclear names)
const RENAMES = { id: 'anchor', meta: 'docInfo', h3: 'heading', p: 'paragraph', ul: 'bullets' };

// Page key -> prefix of its fields on api::page.page
const PAGE_PREFIX = {
  contact: 'contact',
  projects: 'projects',
  insights: 'insights',
  privacy: 'legal',
  terms: 'legal',
  'error-404': 'message',
  'error-500': 'message',
  maintenance: 'message',
};

// A list -> text with one item per line.
const toLines = (list) => {
  if (!Array.isArray(list)) return null;
  if (list.some((item) => String(item).includes('\n'))) throw new Error(`List item contains a line break: ${list}`);
  return list.join('\n');
};

// Returns upload(relUrl) -> media id. Each file in the Astro public folder is uploaded once.
function createUploader(app) {
  const cache = new Map();
  return (relUrl) => {
    if (!relUrl || !relUrl.startsWith('/')) return null;
    if (!cache.has(relUrl)) {
      cache.set(
        relUrl,
        (async () => {
          const name = `content${relUrl.replace(/\//g, '-')}`;
          const existing = await app.query('plugin::upload.file').findOne({ where: { name } });
          if (existing) return existing.id;
          const abs = path.join(PUBLIC_DIR, relUrl);
          if (!fs.existsSync(abs)) {
            console.warn(`  [media] missing file ${relUrl}, keeping the path only`);
            return null;
          }
          const [file] = await app.plugin('upload').service('upload').upload({
            data: { fileInfo: { name } },
            files: {
              filepath: abs,
              originalFilename: path.basename(abs),
              mimetype: MIME[path.extname(abs).slice(1)] || 'application/octet-stream',
              size: fs.statSync(abs).size,
            },
          });
          return file.id;
        })()
      );
    }
    return cache.get(relUrl);
  };
}

async function toFields(app, upload, attributes, json) {
  const data = {};
  for (const [key, value] of Object.entries(json)) {
    const name = RENAMES[key] || key;
    if (attributes[`${name}Lines`]) {
      data[`${name}Lines`] = toLines(value);
      continue;
    }
    const attribute = attributes[name];
    if (!attribute) throw new Error(`No Strapi field for "${key}"`);
    if (attribute.type !== 'component' || value === null) {
      data[name] = value;
    } else if (attribute.repeatable) {
      data[name] = [];
      for (const item of value) data[name].push(await toComponent(app, upload, attribute.component, item));
    } else {
      data[name] = await toComponent(app, upload, attribute.component, value);
    }
  }
  return data;
}

async function toComponent(app, upload, uid, value) {
  const { attributes } = app.components[uid];
  if (uid === 'content.spec-row') return { code: value[0], description: value[1] };
  if (!attributes.filePath) return toFields(app, upload, attributes, value);
  // Image ({ url, alt }) or icon (a path string): keep the path and attach the uploaded file.
  const { url, ...rest } = typeof value === 'string' ? { url: value } : value;
  return {
    filePath: url,
    upload: await upload(url),
    ...(await toFields(app, upload, attributes, rest)),
  };
}

const subServiceFields = (app, upload, content) =>
  toFields(app, upload, app.contentTypes['api::sub-service.sub-service'].attributes, content);

async function pageFields(app, upload, key, content) {
  const prefix = PAGE_PREFIX[key];
  const prefixed = Object.fromEntries(
    Object.entries(content).map(([k, v]) => {
      const name = RENAMES[k] || k;
      return [prefix + name.charAt(0).toUpperCase() + name.slice(1), v];
    })
  );
  return toFields(app, upload, app.contentTypes['api::page.page'].attributes, prefixed);
}

const projectDetailFields = (app, upload, content) =>
  toFields(app, upload, app.contentTypes['api::project-detail.project-detail'].attributes, content);

const articleFields = (app, upload, content) =>
  toFields(app, upload, app.contentTypes['api::article.article'].attributes, content);

// Service breadcrumb ([{ text, url }]) and footer ({ ... }) -> components.
async function serviceExtraFields(app, upload, { breadcrumb, footer }) {
  const { attributes } = app.contentTypes['api::service.service'];
  return {
    ...(await toFields(app, upload, attributes, { heroBreadcrumbLinks: breadcrumb || [] })),
    footerSection: footer ? await toComponent(app, upload, attributes.footerSection.component, footer) : null,
  };
}

module.exports = { PAGE_PREFIX, toLines, createUploader, subServiceFields, projectDetailFields, articleFields, pageFields, serviceExtraFields };
