'use strict';

// Syncs the Figma Service pages (Sipil 563:2517, Kelautan 826:1543; older Sipil 563:2126)
// into an EXISTING Strapi install.
// Source of truth: ../jobs-engineering/src/data/content/{en/services/civil-structural,id/services/sipil-struktur}.json
// (seed-services.js skips when services exist, so this script updates in place.)
//
//   node scripts/update-service-figma.js            (SEED_SITE_SLUG=jakarta by default)

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');
const fields = require('./lib/content-fields');

const ASTRO_ROOT = path.join(__dirname, '..', '..', 'jobs-engineering');
const PUBLIC_DIR = path.join(ASTRO_ROOT, 'public');
const CONTENT_DIR = path.join(ASTRO_ROOT, 'src', 'data', 'content');
const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

const readJson = (rel) => JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, rel), 'utf8'));
const MIME = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };
const mediaCache = new Map();

async function uploadImage(strapi, relUrl) {
  if (!relUrl) return null;
  if (mediaCache.has(relUrl)) return mediaCache.get(relUrl);

  const job = (async () => {
    const name = path.basename(relUrl);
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
        originalFilename: path.basename(abs),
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

function serviceDetailData(d, ids) {
  return {
    template: d.template || 'default',
    variant: d.variant || 'marine',
    metaTitle: d.seo?.metaTitle,
    metaDescription: d.seo?.metaDescription,
    metaKeywords: d.seo?.metaKeywords,
    ogImage: ids.og,

    heroEyebrow: d.hero?.eyebrow,
    heroTitle: d.hero?.title,
    heroTitleMuted: d.hero?.titleMuted,
    heroTitleMobile: d.hero?.titleMobile ?? null,
    heroTitleMutedMobile: d.hero?.titleMutedMobile ?? null,
    heroDescription: d.hero?.description,
    heroDescriptionMobile: d.hero?.descriptionMobile,
    heroPrimaryButtonText: d.hero?.primaryButton?.text,
    heroPrimaryButtonUrl: d.hero?.primaryButton?.url,
    heroSecondaryButtonText: d.hero?.secondaryButton?.text,
    heroSecondaryButtonUrl: d.hero?.secondaryButton?.url,
    heroImage: ids.hero,
    trustText: d.trust?.text,

    overviewEyebrow: d.overview?.eyebrow,
    overviewTitle: d.overview?.title,
    overviewTitleMuted: d.overview?.titleMuted,
    overviewDescription: d.overview?.description,
    overviewCtaText: d.overview?.cta?.text,
    overviewCtaUrl: d.overview?.cta?.url,

    scopeEyebrow: d.scope?.eyebrow,
    scopeTitle: d.scope?.title,
    scopeTitleMuted: d.scope?.titleMuted,
    scopeDescription: d.scope?.description,
    scopeDescriptionMobile: d.scope?.descriptionMobile,
    scopeItems: (d.scope?.items || []).map((i) => ({
      title: i.title,
      icon: i.icon,
      summary: i.summary,
      description: i.description,
      ctaText: i.cta?.text,
      ctaUrl: i.cta?.url,
    })),

    faqEyebrow: d.faq?.eyebrow,
    faqTitle: d.faq?.title,
    faqItems: (d.faq?.items || []).map((f) => ({ question: f.question, answer: f.answer })),

    ctaEyebrow: d.cta?.eyebrow,
    ctaTitle: d.cta?.title,
    ctaTitleMuted: d.cta?.titleMuted,
    ctaDescription: d.cta?.description,
    ctaLinkText: d.cta?.cta?.text,
    ctaLinkUrl: d.cta?.cta?.url,
    ctaBriefTitle: d.cta?.brief?.title,
    ctaBriefFields: (d.cta?.brief?.fields || []).map((f) => ({ label: f.label, value: f.value, optionsLines: (f.options || []).join('\n') || null })),
    ctaButtonText: d.cta?.form?.buttonText,
    ctaImage: ids.cta,

    // `?? null` so a section removed from the JSON is cleared in Strapi too.
    closingTitle: d.closing?.title ?? null,
    closingDescription: d.closing?.description ?? null,
    closingPrimaryText: d.closing?.primaryButton?.text ?? null,
    closingPrimaryUrl: d.closing?.primaryButton?.url ?? null,
    closingSecondaryText: d.closing?.secondaryButton?.text ?? null,
    closingSecondaryUrl: d.closing?.secondaryButton?.url ?? null,
  };
}

const TARGETS = [
  { locale: 'en', slug: 'civil-structural', file: 'en/services/civil-structural.json' },
  { locale: 'id', slug: 'sipil-struktur', file: 'id/services/sipil-struktur.json' },
  // Figma 826:1543 "Layanan Teknik Kelautan"
  { locale: 'en', slug: 'marine-offshore', file: 'en/services/marine-offshore.json' },
  { locale: 'id', slug: 'marine-lepas-pantai', file: 'id/services/marine-lepas-pantai.json' },
];

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    const docs = app.documents('api::service.service');
    const upload = fields.createUploader(app);
    for (const t of TARGETS) {
      const detail = readJson(t.file);
      const found = await docs.findMany({ locale: t.locale, filters: { slug: t.slug, site: SITE }, limit: 1 });
      if (!found.length) {
        console.warn(`[skip] no ${t.locale} service with slug "${t.slug}" for site ${SITE}`);
        continue;
      }
      const ids = {
        hero: await uploadImage(app, detail.hero?.image?.url),
        og: await uploadImage(app, detail.seo?.ogImage || detail.hero?.image?.url),
        cta: await uploadImage(app, detail.cta?.image?.url),
      };
      await docs.update({
        documentId: found[0].documentId,
        locale: t.locale,
        data: {
          ...serviceDetailData(detail, ids),
          // Breadcrumb and footer (template "final", Figma 826:1777)
          ...(await fields.serviceExtraFields(app, upload, { breadcrumb: detail.hero?.breadcrumb, footer: detail.footer })),
        },
        status: 'published',
      });
      console.log(`Updated ${t.locale} service "${t.slug}" (${found[0].documentId})`);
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
