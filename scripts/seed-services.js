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

async function buildDetailData(strapi, detail, heroImageId, ogImageId, projectImageIds, avatarId, ctaImageId) {
  return {
    metaTitle: detail.seo?.metaTitle,
    metaDescription: detail.seo?.metaDescription,
    metaKeywords: detail.seo?.metaKeywords,
    ogImage: ogImageId,
    heroTitle: detail.hero?.title,
    heroDescription: detail.hero?.description,
    heroImage: heroImageId,
    overviewEyebrow: detail.overview?.eyebrow,
    overviewTitle: detail.overview?.title,
    overviewTitleMuted: detail.overview?.titleMuted,
    overviewDescription: detail.overview?.description,
    stats: (detail.overview?.stats || []).map((s) => ({ value: s.value, label: s.label })),
    scopeEyebrow: detail.scope?.eyebrow,
    scopeTitle: detail.scope?.title,
    scopeTitleMuted: detail.scope?.titleMuted,
    workEyebrow: detail.work?.eyebrow,
    workTitle: detail.work?.title,
    projects: (detail.work?.projects || []).map((p, i) => ({
      title: p.title,
      description: p.description,
      category: p.category || (p.tags ? p.tags[0] : undefined),
      tags: p.tags || null,
      url: p.cta?.url,
      image: projectImageIds[i] || null,
    })),
    faqEyebrow: detail.faq?.eyebrow,
    faqTitle: detail.faq?.title,
    faqItems: (detail.faq?.items || []).map((f) => ({ question: f.question, answer: f.answer })),
    testimonialsEyebrow: detail.testimonials?.eyebrow,
    testimonialsTitle: detail.testimonials?.title,
    testimonialsTitleMuted: detail.testimonials?.titleMuted,
    testimonials: (detail.testimonials?.list || []).map((t) => ({
      quote: t.quote,
      name: t.name,
      role: t.role,
      avatar: avatarId,
    })),
    ctaEyebrow: detail.cta?.eyebrow,
    ctaTitle: detail.cta?.title,
    ctaTitleMuted: detail.cta?.titleMuted,
    ctaDescription: detail.cta?.description,
    ctaButtonText: detail.cta?.form?.buttonText,
    ctaImage: ctaImageId,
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
    const avatarId = await uploadImage(app, '/images/home/testimonials/avatar.webp', 'avatar');

    const projectImageUrls = (enDetail.work?.projects || []).map((p) => p.image?.url);
    const projectImageIds = [];
    for (const url of projectImageUrls) {
      projectImageIds.push(await uploadImage(app, url));
    }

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
        const enDetailData = await buildDetailData(app, enDetail, heroImageId, ogImageId, projectImageIds, avatarId, ctaImageId);
        const idDetailData = await buildDetailData(app, idDetail, heroImageId, ogImageId, projectImageIds, avatarId, ctaImageId);
        enData = { ...enData, ...enDetailData, slug: slugEn, order: i + 1 };
        idData = { ...idData, ...idDetailData, slug: slugId, order: i + 1 };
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
