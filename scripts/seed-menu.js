'use strict';

const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const CONTENT_DIR = path.join(__dirname, '..', '..', 'jobs-engineering', 'src', 'data', 'content');

function readJson(relPath) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, relPath), 'utf8'));
}

const enNav = readJson('en/nav.json');
const idNav = readJson('id/nav.json');

const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

function toDropdown(nav) {
  const dd = nav.dropdown || {};
  const links = (arr) => (arr || []).map((l) => ({ name: l.name, href: l.href }));
  return {
    dropdownFocusTitle: dd.focusTitle,
    dropdownColumns: (dd.columns || []).map((c) => ({ title: c.title, label: c.label, href: c.href, links: links(c.links) })),
    dropdownOther: dd.other ? { title: dd.other.title, links: links(dd.other.links) } : null,
  };
}

function buildMenuData(nav) {
  return {
    logoText: nav.logo?.text,
    logoHref: nav.logo?.href,
    links: (nav.links || []).map((l) => ({ name: l.name, href: l.href, icon: l.icon })),
    ...toDropdown(nav),
    ctaText: nav.ctaButton?.text,
    ctaHref: nav.ctaButton?.href,
  };
}

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    const existing = await app.documents('api::menu.menu').findFirst({ locale: 'en', filters: { site: SITE } });
    if (existing) {
      console.log(`Menu (en, site=${SITE}) already seeded — skipping.`);
      return;
    }

    const created = await app.documents('api::menu.menu').create({
      data: { ...buildMenuData(enNav), site: SITE },
      locale: 'en',
      status: 'published',
    });

    await app.documents('api::menu.menu').update({
      documentId: created.documentId,
      locale: 'id',
      data: { ...buildMenuData(idNav), site: SITE },
      status: 'published',
    });

    console.log(`Menu created for site="${SITE}": documentId ${created.documentId} (en + id)`);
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
