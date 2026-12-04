'use strict';

// Pushes nav.json `links`, `ctaButton` and `dropdown.columns` (Services mega menu) into the existing
// Strapi menu entry for both locales. Run: node scripts/update-menu-dropdown.js
const path = require('path');
const fs = require('fs');
const { compileStrapi, createStrapi } = require('@strapi/strapi');

const CONTENT_DIR = path.join(__dirname, '..', '..', 'jobs-engineering', 'src', 'data', 'content');
const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

function readNav(locale) {
  return JSON.parse(fs.readFileSync(path.join(CONTENT_DIR, locale, 'nav.json'), 'utf8'));
}

function toDropdown(nav) {
  const dd = nav.dropdown || {};
  const links = (arr) => (arr || []).map((l) => ({ name: l.name, href: l.href }));
  return {
    dropdownFocusTitle: dd.focusTitle,
    dropdownColumns: (dd.columns || []).map((c) => ({ title: c.title, label: c.label, href: c.href, links: links(c.links) })),
    dropdownOther: dd.other ? { title: dd.other.title, links: links(dd.other.links) } : null,
  };
}

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    const existing = await app.documents('api::menu.menu').findFirst({ locale: 'en', filters: { site: SITE } });
    if (!existing) throw new Error(`No menu for site=${SITE}. Run seed-menu.js first.`);

    for (const locale of ['en', 'id']) {
      await app.documents('api::menu.menu').update({
        documentId: existing.documentId,
        locale,
        data: {
          ...toDropdown(readNav(locale)),
          ctaText: readNav(locale).ctaButton?.text,
          ctaHref: readNav(locale).ctaButton?.href,
          links: (readNav(locale).links || []).map((l) => ({ name: l.name, href: l.href, icon: l.icon, hasDropdown: !!l.hasDropdown })),
        },
        status: 'published',
      });
      console.log(`Menu dropdown updated (${locale}, site=${SITE})`);
    }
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
