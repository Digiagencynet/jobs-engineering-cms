'use strict';

// Syncs the Figma home redesign (node 563:65) into an EXISTING Strapi install.
// Source of truth: ../jobs-engineering/src/data/content/{en,id}/{home,nav,footer}.json
// (seed-*.js skip when an entry exists, so this script updates in place.)
//
//   node scripts/update-home-figma.js            (SEED_SITE_SLUG=jakarta by default)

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

async function homeData(strapi, h) {
  return {
    metaTitle: h.seo?.metaTitle,
    metaDescription: h.seo?.metaDescription,
    metaKeywords: h.seo?.metaKeywords,
    ogImage: await uploadImage(strapi, h.seo?.ogImage),

    heroTitle: h.hero?.title,
    heroTitleMuted: h.hero?.titleMuted,
    heroDescription: h.hero?.description,
    heroPrimaryButtonText: h.hero?.primaryButton?.text,
    heroPrimaryButtonUrl: h.hero?.primaryButton?.url,
    heroSecondaryButtonText: h.hero?.secondaryButton?.text,
    heroSecondaryButtonUrl: h.hero?.secondaryButton?.url,
    heroImage: await uploadImage(strapi, h.hero?.image?.url),
    heroImageAlt: h.hero?.image?.alt,

    trustText: h.trust?.text,

    whoWeAreEyebrow: h.whoWeAre?.eyebrow,
    whoWeAreTitle: h.whoWeAre?.title,
    whoWeAreTitleMuted: h.whoWeAre?.titleMuted,
    whoWeAreDescription: h.whoWeAre?.description,
    whoWeAreCtaText: h.whoWeAre?.cta?.text,
    whoWeAreCtaUrl: h.whoWeAre?.cta?.url,

    servicesEyebrow: h.services?.eyebrow,
    servicesTitle: h.services?.title,
    servicesTitleMuted: h.services?.titleMuted,
    servicesDescription: h.services?.description,
    serviceCards: await Promise.all(
      (h.services?.cards || []).map(async (c) => ({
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

    sectorsEyebrow: h.sectors?.eyebrow,
    sectorsTitle: h.sectors?.title,
    sectorsTitleMuted: h.sectors?.titleMuted,
    sectors: await Promise.all(
      (h.sectors?.items || []).map(async (s) => ({
        name: s.name,
        description: s.description,
        image: await uploadImage(strapi, s.image?.url),
        imageAlt: s.image?.alt,
        ctaText: s.cta?.text,
        ctaUrl: s.cta?.url,
      }))
    ),

    workEyebrow: h.work?.eyebrow,
    workTitle: h.work?.title,
    workSubtitle: h.work?.subtitle,
    workCtaText: h.work?.cta?.text,
    workCtaUrl: h.work?.cta?.url,
    workScrollHint: h.work?.scrollHint,
    workCardTitle: h.work?.card?.title,
    workCardDescription: h.work?.card?.description,
    workCardLinkText: h.work?.card?.cta?.text,
    workCardLinkUrl: h.work?.card?.cta?.url,
    projects: await Promise.all(
      (h.work?.projects || []).map(async (p) => ({
        title: p.title,
        description: p.description,
        category: p.category || null,
        tagsLines: (p.tags || []).join('\n') || null,
        url: p.cta?.url,
        image: await uploadImage(strapi, p.image?.url),
      }))
    ),

    faqEyebrow: h.faq?.eyebrow,
    faqTitle: h.faq?.title,
    faqItems: (h.faq?.items || []).map((f) => ({ question: f.question, answer: f.answer })),

    ctaEyebrow: h.cta?.eyebrow,
    ctaTitle: h.cta?.title,
    ctaTitleMuted: h.cta?.titleMuted || null,
    ctaDescription: h.cta?.description,
    ctaButtonText: h.cta?.form?.buttonText,
    ctaLinkText: h.cta?.cta?.text,
    ctaLinkUrl: h.cta?.cta?.url,
    ctaBriefTitle: h.cta?.brief?.title,
    ctaBriefFields: (h.cta?.brief?.fields || []).map((f) => ({ label: f.label, value: f.value, optionsLines: (f.options || []).join('\n') || null })),
    ctaImage: await uploadImage(strapi, h.cta?.image?.url),
    ctaImageAlt: h.cta?.image?.alt,
  };
}

const menuData = (nav) => ({
  logoText: nav.logo?.text,
  logoHref: nav.logo?.href,
  links: (nav.links || []).map((l) => ({ name: l.name, href: l.href, icon: l.icon, hasDropdown: !!l.hasDropdown })),
  ctaText: nav.ctaButton?.text,
  ctaHref: nav.ctaButton?.href,
});

const footerData = (f) => ({
  brandName: f.brandName,
  tagline: f.tagline,
  columns: (f.columns || []).map((c) => ({
    title: c.title,
    links: (c.links || []).map((l) => ({ name: l.name, href: l.href })),
  })),
  legal: (f.legal || []).map((l) => ({ name: l.name, href: l.href })),
  copyright: f.copyright,
  wordmark: f.wordmark,
});

async function updateBoth(app, uid, buildFor) {
  const existing = await app.documents(uid).findFirst({ locale: 'en', filters: { site: SITE } });
  if (!existing) {
    console.warn(`  [skip] no ${uid} entry for site=${SITE} — run its seed-*.js first`);
    return;
  }
  for (const locale of ['en', 'id']) {
    const data = await buildFor(locale);
    await app.documents(uid).update({ documentId: existing.documentId, locale, data, status: 'published' });
    console.log(`  [ok] ${uid} ${locale} updated`);
  }
}

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    console.log('Home…');
    await updateBoth(app, 'api::home.home', async (l) => homeData(app, readJson(`${l}/home.json`)));
    console.log('Menu…');
    await updateBoth(app, 'api::menu.menu', async (l) => menuData(readJson(`${l}/nav.json`)));
    console.log('Footer…');
    await updateBoth(app, 'api::footer.footer', async (l) => footerData(readJson(`${l}/footer.json`)));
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
