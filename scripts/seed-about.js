'use strict';

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const ASTRO_ROOT = path.join(__dirname, '..', '..', 'jobs-engineering');
const PUBLIC_DIR = path.join(ASTRO_ROOT, 'public');
const CONTENT_DIR = path.join(ASTRO_ROOT, 'src', 'data', 'content');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, relPath), 'utf8'));
}

const enAbout = readJson('en/about.json');
const idAbout = readJson('id/about.json');

const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

const mediaCache = new Map();

async function uploadImage(strapi, relUrl, name) {
  if (!relUrl) return null;
  if (mediaCache.has(relUrl)) return mediaCache.get(relUrl);

  const uploadPromise = (async () => {
    const displayName = name || path.basename(relUrl);
    const existing = await strapi.query('plugin::upload.file').findOne({ where: { name: displayName } });
    if (existing) {
      console.log(`  [media] reusing existing "${displayName}" -> id ${existing.id}`);
      return existing.id;
    }

    const absPath = path.join(PUBLIC_DIR, relUrl);
    if (!fs.existsSync(absPath)) {
      console.warn(`  [skip] image not found: ${absPath}`);
      return null;
    }

    const stat = fs.statSync(absPath);
    const ext = path.extname(absPath).slice(1);
    const mimeMap = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };

    const [uploaded] = await strapi.plugin('upload').service('upload').upload({
      data: { fileInfo: { name: displayName } },
      files: {
        filepath: absPath,
        originalFilename: path.basename(absPath),
        mimetype: mimeMap[ext] || 'application/octet-stream',
        size: stat.size,
      },
    });

    console.log(`  [media] uploaded ${relUrl} -> id ${uploaded.id}`);
    return uploaded.id;
  })();

  mediaCache.set(relUrl, uploadPromise);
  return uploadPromise;
}

async function buildAboutData(strapi, about, heroImageId, introImageIds, valuesImageId) {
  return {
    metaTitle: about.seo?.metaTitle,
    metaDescription: about.seo?.metaDescription,
    metaKeywords: about.seo?.metaKeywords,
    ogImage: heroImageId,

    heroTitle: about.hero?.title,
    heroTitleMuted: about.hero?.titleMuted,
    heroDescription: about.hero?.description,
    heroPrimaryButtonText: about.hero?.primaryButton?.text,
    heroPrimaryButtonUrl: about.hero?.primaryButton?.url,
    heroSecondaryButtonText: about.hero?.secondaryButton?.text,
    heroSecondaryButtonUrl: about.hero?.secondaryButton?.url,
    heroImage: heroImageId,
    heroImageAlt: about.hero?.image?.alt,

    introEyebrow: about.intro?.eyebrow,
    introTitle: about.intro?.title,
    introDescription: about.intro?.description,
    introImages: introImageIds.filter(Boolean),

    valuesEyebrow: about.values?.eyebrow,
    valuesTitle: about.values?.title,
    valuesTitleMuted: about.values?.titleMuted,
    valuesTagsLines: (about.values?.tags || []).join('\n') || null,
    valuesDescription: about.values?.description,
    valuesImage: valuesImageId,
    valuesImageAlt: about.values?.image?.alt,
  };
}

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    const existing = await app.documents('api::about.about').findFirst({ locale: 'en', filters: { site: SITE } });
    if (existing) {
      console.log(`About (en, site=${SITE}) already seeded — skipping.`);
      return;
    }

    const heroImageId = await uploadImage(app, enAbout.hero?.image?.url, 'about-hero');

    // office-detail.webp repeats 3x in source JSON — upload once, reuse id 3x
    const introImageUrl = enAbout.intro?.images?.[0]?.url;
    const introImageId = await uploadImage(app, introImageUrl, 'office-detail');
    const introImageIds = (enAbout.intro?.images || []).map(() => introImageId);

    const valuesImageId = await uploadImage(app, enAbout.values?.image?.url, 'industry-port');

    console.log('Building EN about data...');
    const enData = await buildAboutData(app, enAbout, heroImageId, introImageIds, valuesImageId);
    console.log('Building ID about data...');
    const idData = await buildAboutData(app, idAbout, heroImageId, introImageIds, valuesImageId);

    const created = await app.documents('api::about.about').create({
      data: { ...enData, site: SITE },
      locale: 'en',
      status: 'published',
    });

    await app.documents('api::about.about').update({
      documentId: created.documentId,
      locale: 'id',
      data: { ...idData, site: SITE },
      status: 'published',
    });

    console.log(`About created for site="${SITE}": documentId ${created.documentId} (en + id)`);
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
