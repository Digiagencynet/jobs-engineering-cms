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

const enHome = readJson('en/home.json');
const idHome = readJson('id/home.json');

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

async function buildHomeData(strapi, home, clientLogoIds, projectImageIds, disciplineIds) {
  return {
    metaTitle: home.seo?.metaTitle,
    metaDescription: home.seo?.metaDescription,
    metaKeywords: home.seo?.metaKeywords,
    ogImage: await uploadImage(strapi, home.seo?.ogImage),

    heroTitle: home.hero?.title,
    heroTitleMuted: home.hero?.titleMuted,
    heroDescription: home.hero?.description,
    heroPrimaryButtonText: home.hero?.primaryButton?.text,
    heroPrimaryButtonUrl: home.hero?.primaryButton?.url,
    heroSecondaryButtonText: home.hero?.secondaryButton?.text,
    heroSecondaryButtonUrl: home.hero?.secondaryButton?.url,
    heroImage: await uploadImage(strapi, home.hero?.image?.url),
    heroImageAlt: home.hero?.image?.alt,

    trustText: home.trust?.text,
    clientsTitle: home.clients?.title,
    clientLogos: (home.clients?.logos || []).map((logo, i) => ({
      name: logo.name,
      logo: clientLogoIds[i] || null,
    })),

    whoWeAreEyebrow: home.whoWeAre?.eyebrow,
    whoWeAreTitle: home.whoWeAre?.title,
    whoWeAreTitleMuted: home.whoWeAre?.titleMuted,
    whoWeAreDescription: home.whoWeAre?.description,
    whoWeAreCtaText: home.whoWeAre?.cta?.text,
    whoWeAreCtaUrl: home.whoWeAre?.cta?.url,
    whoWeAreStats: (home.whoWeAre?.stats || []).map((s) => ({ value: s.value, label: s.label })),

    servicesEyebrow: home.services?.eyebrow,
    servicesTitle: home.services?.title,
    servicesTitleMuted: home.services?.titleMuted,
    servicesDescription: home.services?.description,
    serviceCards: await Promise.all(
      (home.services?.cards || []).map(async (c) => ({
        title: c.title,
        subtitle: c.subtitle,
        description: c.description,
        tagsLines: (c.tags || []).join('\n') || null,
        image: await uploadImage(strapi, c.image?.url),
        imageAlt: c.image?.alt,
        ctaText: c.cta?.text,
        ctaUrl: c.cta?.url,
        comingSoon: c.comingSoon || null,
      }))
    ),

    sectorsEyebrow: home.sectors?.eyebrow,
    sectorsTitle: home.sectors?.title,
    sectorsTitleMuted: home.sectors?.titleMuted,
    sectors: await Promise.all(
      (home.sectors?.items || []).map(async (x) => ({
        name: x.name,
        description: x.description,
        image: await uploadImage(strapi, x.image?.url),
        imageAlt: x.image?.alt,
        ctaText: x.cta?.text,
        ctaUrl: x.cta?.url,
      }))
    ),

    disciplinesEyebrow: home.disciplines?.eyebrow,
    disciplinesTitle: home.disciplines?.title,
    disciplinesTitleMuted: home.disciplines?.titleMuted,
    disciplines: disciplineIds,

    workEyebrow: home.work?.eyebrow,
    workTitle: home.work?.title,
    workSubtitle: home.work?.subtitle,
    workCtaText: home.work?.cta?.text,
    workCtaUrl: home.work?.cta?.url,
    workScrollHint: home.work?.scrollHint,
    workCardTitle: home.work?.card?.title,
    workCardDescription: home.work?.card?.description,
    workCardLinkText: home.work?.card?.cta?.text,
    workCardLinkUrl: home.work?.card?.cta?.url,
    projects: (home.work?.projects || []).map((p, i) => ({
      title: p.title,
      description: p.description,
      category: p.category || (p.tags ? p.tags[0] : undefined),
      tagsLines: (p.tags || []).join('\n') || null,
      url: p.cta?.url,
      image: projectImageIds[i] || null,
    })),

    faqEyebrow: home.faq?.eyebrow,
    faqTitle: home.faq?.title,
    faqItems: (home.faq?.items || []).map((f) => ({ question: f.question, answer: f.answer })),

    testimonialsEyebrow: home.testimonials?.eyebrow,
    testimonialsTitle: home.testimonials?.title,
    testimonialsTitleMuted: home.testimonials?.titleMuted,
    testimonials: await Promise.all(
      (home.testimonials?.list || []).map(async (t) => ({
        quote: t.quote,
        name: t.name,
        role: t.role,
        avatar: await uploadImage(strapi, t.avatar),
      }))
    ),

    ctaEyebrow: home.cta?.eyebrow,
    ctaTitle: home.cta?.title,
    ctaTitleMuted: home.cta?.titleMuted,
    ctaDescription: home.cta?.description,
    ctaButtonText: home.cta?.form?.buttonText,
    ctaLinkText: home.cta?.cta?.text,
    ctaLinkUrl: home.cta?.cta?.url,
    ctaBriefTitle: home.cta?.brief?.title,
    ctaBriefFields: (home.cta?.brief?.fields || []).map((f) => ({ label: f.label, value: f.value, optionsLines: (f.options || []).join('\n') || null })),
    ctaImage: await uploadImage(strapi, home.cta?.image?.url),
    ctaImageAlt: home.cta?.image?.alt,
  };
}

async function main() {
  console.log('Compiling & loading Strapi...');
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

  try {
    const existing = await app.documents('api::home.home').findFirst({
      locale: 'en',
      filters: { site: SITE },
    });
    if (existing) {
      console.log(`Home (en, site=${SITE}) already seeded — skipping.`);
      return;
    }

    const clientLogoIds = [];
    for (const logo of enHome.clients?.logos || []) {
      clientLogoIds.push(await uploadImage(app, logo.image, logo.name));
    }

    const projectImageUrls = (enHome.work?.projects || []).map((p) => p.image?.url);
    const projectImageIds = [];
    for (const url of projectImageUrls) {
      projectImageIds.push(await uploadImage(app, url));
    }

    // Link to existing Service entries (created by seed-services.js) via slug
    const enServices = await app.documents('api::service.service').findMany({ locale: 'en', fields: ['documentId', 'slug', 'order'] });
    const idServices = await app.documents('api::service.service').findMany({ locale: 'id', fields: ['documentId', 'slug', 'order'] });
    enServices.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    idServices.sort((a, b) => (a.order ?? 0) - (b.order ?? 0));
    const enDisciplineIds = enServices.map((s) => s.documentId);
    const idDisciplineIds = idServices.map((s) => s.documentId);

    console.log('Building EN home data...');
    const enData = await buildHomeData(app, enHome, clientLogoIds, projectImageIds, enDisciplineIds);
    console.log('Building ID home data...');
    const idData = await buildHomeData(app, idHome, clientLogoIds, projectImageIds, idDisciplineIds);

    const created = await app.documents('api::home.home').create({
      data: { ...enData, site: SITE },
      locale: 'en',
      status: 'published',
    });

    await app.documents('api::home.home').update({
      documentId: created.documentId,
      locale: 'id',
      data: { ...idData, site: SITE },
      status: 'published',
    });

    console.log(`Home created for site="${SITE}": documentId ${created.documentId} (en + id)`);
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
