'use strict';

// Syncs the Figma About page (desktop 563:1070, mobile 563:1414) into an EXISTING Strapi install.
// Source of truth: ../jobs-engineering/src/data/content/{id,en}/about.json
// Updates the About entry of SEED_SITE_SLUG per locale (creates it when missing).
//
//   node scripts/update-about-figma.js            (SEED_SITE_SLUG=jakarta by default)

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const ASTRO_ROOT = path.join(__dirname, '..', '..', 'jobs-engineering');
const PUBLIC_DIR = path.join(ASTRO_ROOT, 'public');
const CONTENT_DIR = path.join(ASTRO_ROOT, 'src', 'data', 'content');
const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, rel), 'utf8'));
const MIME = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
const mediaCache = new Map();

// The About images have generic file names (cta.webp, team.webp, ...), so they are stored in the
// media library as "about-<name>" to avoid reusing an unrelated file with the same name.
async function uploadImage(strapi, relUrl) {
  if (!relUrl) return null;
  if (mediaCache.has(relUrl)) return mediaCache.get(relUrl);

  const job = (async () => {
    const name = `about-${path.basename(relUrl)}`;
    const existing = await strapi.query('plugin::upload.file').findOne({ where: { name } });
    if (existing) {
      console.log(`  [media] reuse ${name} -> ${existing.id}`);
      return existing.id;
    }
    const abs = path.join(PUBLIC_DIR, relUrl);
    if (!fs.existsSync(abs)) {
      console.warn(`  [skip] missing file ${abs}`);
      return null;
    }
    const ext = path.extname(abs).slice(1);
    const [file] = await strapi.plugin('upload').service('upload').upload({
      data: { fileInfo: { name } },
      files: {
        filepath: abs,
        originalFilename: name,
        mimetype: MIME[ext] || 'application/octet-stream',
        size: fs.statSync(abs).size,
      },
    });
    console.log(`  [media] uploaded ${name} -> ${file.id}`);
    return file.id;
  })();

  mediaCache.set(relUrl, job);
  return job;
}

function aboutData(d, ids) {
  return {
    metaTitle: d.seo?.metaTitle,
    metaDescription: d.seo?.metaDescription,
    metaKeywords: d.seo?.metaKeywords,
    ogImage: ids.og,

    heroEyebrow: d.hero?.eyebrow,
    heroTitle: d.hero?.title,
    heroTitleMuted: d.hero?.titleMuted,
    heroDescription: d.hero?.description,
    heroPrimaryButtonText: d.hero?.primaryButton?.text,
    heroPrimaryButtonUrl: d.hero?.primaryButton?.url,
    heroSecondaryButtonText: d.hero?.secondaryButton?.text,
    heroSecondaryButtonUrl: d.hero?.secondaryButton?.url,
    heroImage: ids.hero,
    heroImageAlt: d.hero?.image?.alt,

    introEyebrow: d.intro?.eyebrow,
    introTitle: d.intro?.title,
    introTitleMuted: d.intro?.titleMuted,
    introDescription: d.intro?.description,
    introDescription2: d.intro?.description2,
    introCtaText: d.intro?.cta?.text,
    introCtaUrl: d.intro?.cta?.url,
    introImage: ids.intro,
    introImageAlt: d.intro?.image?.alt,

    valuesEyebrow: d.values?.eyebrow,
    valuesTitle: d.values?.title,
    valuesTitleMuted: d.values?.titleMuted,
    valuesItems: (d.values?.items || []).map((i) => ({ title: i.title, description: i.description })),
    valuesImage: ids.values,
    valuesImageAlt: d.values?.image?.alt,

    teamEyebrow: d.team?.eyebrow,
    teamTitle: d.team?.title,
    teamTitleMuted: d.team?.titleMuted,
    teamDescription: d.team?.description,
    teamCaption: d.team?.caption,
    teamImage: ids.team,
    teamImageAlt: d.team?.image?.alt,

    faqEyebrow: d.faq?.eyebrow,
    faqTitle: d.faq?.title,
    faqItems: (d.faq?.items || []).map((f) => ({ question: f.question, answer: f.answer })),

    ctaEyebrow: d.cta?.eyebrow,
    ctaTitle: d.cta?.title,
    ctaDescription: d.cta?.description,
    ctaLinkText: d.cta?.cta?.text,
    ctaLinkUrl: d.cta?.cta?.url,
    ctaBriefTitle: d.cta?.brief?.title,
    ctaBriefFields: (d.cta?.brief?.fields || []).map((f) => ({ label: f.label, value: f.value, optionsLines: (f.options || []).join('\n') || null })),
    ctaButtonText: d.cta?.form?.buttonText,
    ctaImage: ids.cta,
    ctaImageAlt: d.cta?.image?.alt,
  };
}

const LOCALES = ['id', 'en'];

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    const docs = app.documents('api::about.about');
    // id first: a missing entry is created in id, then en is added as a locale of the same document.
    let documentId = null;
    for (const locale of LOCALES) {
      const d = readJson(`${locale}/about.json`);
      const ids = {
        og: await uploadImage(app, d.seo?.ogImage || d.hero?.image?.url),
        hero: await uploadImage(app, d.hero?.image?.url),
        intro: await uploadImage(app, d.intro?.image?.url),
        values: await uploadImage(app, d.values?.image?.url),
        team: await uploadImage(app, d.team?.image?.url),
        cta: await uploadImage(app, d.cta?.image?.url),
      };
      const data = aboutData(d, ids);

      const found = await docs.findMany({ locale, filters: { site: SITE }, limit: 1 });
      if (found.length) {
        documentId = found[0].documentId;
        await docs.update({ documentId, locale, data, status: 'published' });
        console.log(`Updated ${locale} about for site ${SITE} (${documentId})`);
      } else if (documentId) {
        await docs.update({ documentId, locale, data: { ...data, site: SITE }, status: 'published' });
        console.log(`Added ${locale} locale to about ${documentId}`);
      } else {
        const created = await docs.create({ locale, data: { ...data, site: SITE }, status: 'published' });
        documentId = created.documentId;
        console.log(`Created ${locale} about for site ${SITE} (${documentId})`);
      }
    }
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
