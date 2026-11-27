'use strict';

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');
const fields = require('./lib/content-fields');

const ASTRO_ROOT = path.join(__dirname, '..', '..', 'jobs-engineering');
const PUBLIC_DIR = path.join(ASTRO_ROOT, 'public');
const CONTENT_DIR = path.join(ASTRO_ROOT, 'src', 'data', 'content');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, relPath), 'utf8'));
}

function slugFromUrl(url) {
  if (!url) return null;
  const parts = url.split('/').filter(Boolean);
  return parts[parts.length - 1];
}

const enHome = readJson('en/home.json');
const idHome = readJson('id/home.json');
const enDetail = readJson('en/services/civil-structural.json');
const idDetail = readJson('id/services/sipil-struktur.json');

const enList = enHome.disciplines.list;
const idList = idHome.disciplines.list;

const mediaCache = new Map();

async function uploadImage(strapi, relUrl, name) {
  if (!relUrl) return null;
  if (mediaCache.has(relUrl)) return mediaCache.get(relUrl);

  const absPath = path.join(PUBLIC_DIR, relUrl);
  if (!fs.existsSync(absPath)) {
    console.warn(`  [skip] image not found: ${absPath}`);
    return null;
  }

  const stat = fs.statSync(absPath);
  const ext = path.extname(absPath).slice(1);
  const mimeMap = { webp: 'image/webp', svg: 'image/svg+xml', png: 'image/png', jpg: 'image/jpeg', jpeg: 'image/jpeg' };

  const [uploaded] = await strapi.plugin('upload').service('upload').upload({
    data: { fileInfo: { name: name || path.basename(absPath) } },
    files: {
      filepath: absPath,
      originalFilename: path.basename(absPath),
      mimetype: mimeMap[ext] || 'application/octet-stream',
      size: stat.size,
    },
  });

  mediaCache.set(relUrl, uploaded.id);
  console.log(`  [media] uploaded ${relUrl} -> id ${uploaded.id}`);
  return uploaded.id;
}

async function buildBaseData(strapi, discipline, ctaText, heroImageId) {
  return {
    name: discipline.name,
    icon: discipline.icon,
    summary: discipline.description,
    ctaText,
    heroTitle: discipline.name,
    heroDescription: discipline.description,
    heroImage: heroImageId,
    metaTitle: discipline.name,
    metaDescription: discipline.description,
  };
}

function serviceDetailData(d, ids) {
  return {
    metaTitle: d.seo?.metaTitle,
    metaDescription: d.seo?.metaDescription,
    metaKeywords: d.seo?.metaKeywords,
    ogImage: ids.og,

    heroEyebrow: d.hero?.eyebrow,
    heroTitle: d.hero?.title,
    heroTitleMuted: d.hero?.titleMuted,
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

    closingTitle: d.closing?.title,
    closingDescription: d.closing?.description,
    closingPrimaryText: d.closing?.primaryButton?.text,
    closingPrimaryUrl: d.closing?.primaryButton?.url,
    closingSecondaryText: d.closing?.secondaryButton?.text,
    closingSecondaryUrl: d.closing?.secondaryButton?.url,
  };
}

async function main() {
  console.log('Compiling & loading Strapi...');
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    // Skip if already seeded
    const existingCount = await app.documents('api::service.service').count({ locale: 'en' });
    if (existingCount > 0) {
      console.log(`Already have ${existingCount} service(s) in 'en' locale — skipping seed.`);
      return;
    }

    const heroImageId = await uploadImage(app, '/images/about/hero/about-hero.webp', 'about-hero');
    const ogImageId = heroImageId;
    const ctaImageId = await uploadImage(app, '/images/home/cta/cta-construction.webp', 'cta-construction');

    for (let i = 0; i < enList.length; i += 1) {
      const enDiscipline = enList[i];
      const idDiscipline = idList[i];
      const slugEn = slugFromUrl(enDiscipline.cta?.url) || `service-${i}`;
      const slugId = slugFromUrl(idDiscipline.cta?.url) || `layanan-${i}`;
      const isDetailed = slugEn === 'civil-structural';

      console.log(`Creating service: ${enDiscipline.name} (${slugEn})`);

      let enData = await buildBaseData(app, enDiscipline, 'Learn more', heroImageId);
      let idData = await buildBaseData(app, idDiscipline, 'Selengkapnya', heroImageId);
      enData.slug = slugEn;
      idData.slug = slugId;
      enData.order = i + 1;
      idData.order = i + 1;

      if (isDetailed) {
        const enDetailData = serviceDetailData(enDetail, { hero: heroImageId, og: ogImageId, cta: ctaImageId });
        const idDetailData = serviceDetailData(idDetail, { hero: heroImageId, og: ogImageId, cta: ctaImageId });
        const upload = fields.createUploader(app);
        const extra = (d) => fields.serviceExtraFields(app, upload, { breadcrumb: d.hero?.breadcrumb, footer: d.footer });
        enData = { ...enData, ...enDetailData, ...(await extra(enDetail)), slug: slugEn, order: i + 1 };
        idData = { ...idData, ...idDetailData, ...(await extra(idDetail)), slug: slugId, order: i + 1 };
      }

      const created = await app.documents('api::service.service').create({
        data: enData,
        locale: 'en',
        status: 'published',
      });

      await app.documents('api::service.service').update({
        documentId: created.documentId,
        locale: 'id',
        data: idData,
        status: 'published',
      });

      console.log(`  -> documentId ${created.documentId} (en + id)`);
    }

    console.log('Seed complete.');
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
