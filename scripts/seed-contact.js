'use strict';

const { compileStrapi, createStrapi } = require('@strapi/strapi');

const SITE = process.env.SEED_SITE_SLUG || 'jakarta';

// PLACEHOLDER data — no real contact info exists anywhere in the codebase yet.
// Branded to match the "JOBS Engineering & Consultancy" site content, but the
// street name ("Contoh" = "Example" in Indonesian) makes clear this needs
// replacing with real values via the Strapi admin before going live.
const shared = {
  email: 'info@jobsengineering.co.id',
  phone: '+62 21 5000 1234',
  whatsapp: '+62 812 3456 7890',
  city: 'Jakarta Selatan',
  postalCode: '12190',
  country: 'Indonesia',
  mapUrl: 'https://maps.google.com/?q=Jakarta+Selatan',
  socials: [
    { platform: 'LinkedIn', url: 'https://linkedin.com/company/jobs-engineering' },
    { platform: 'Instagram', url: 'https://instagram.com/jobsengineering' },
  ],
};

const enData = {
  ...shared,
  addressLine: 'Jl. Contoh Raya No. 123, Jakarta Selatan, DKI Jakarta 12190',
  officeHours: 'Mon–Fri, 09:00–17:00 WIB',
};

const idData = {
  ...shared,
  addressLine: 'Jl. Contoh Raya No. 123, Jakarta Selatan, DKI Jakarta 12190',
  officeHours: 'Senin–Jumat, 09.00–17.00 WIB',
};

async function main() {
  const appContext = await compileStrapi();
  const app = await createStrapi(appContext).load();
  app.log.level = 'error';

  try {
    const existing = await app.documents('api::contact.contact').findFirst({ locale: 'en', filters: { site: SITE } });
    if (existing) {
      console.log(`Contact (en, site=${SITE}) already seeded — skipping.`);
      return;
    }

    const created = await app.documents('api::contact.contact').create({
      data: { ...enData, site: SITE },
      locale: 'en',
      status: 'published',
    });

    await app.documents('api::contact.contact').update({
      documentId: created.documentId,
      locale: 'id',
      data: { ...idData, site: SITE },
      status: 'published',
    });

    console.log(`Contact created for site="${SITE}": documentId ${created.documentId} (en + id) — PLACEHOLDER data, replace before launch`);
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
