'use strict';

// Makes the edit screens readable for non-technical editors: Indonesian field labels, short
// help texts, titled accordion rows and fields in the order they appear on the website.
// Only the admin layout is changed, never content. It replaces label or layout changes made
// by hand under "Configure the view".
//
//   node scripts/setup-editor-labels.js

const { compileStrapi, createStrapi } = require('@strapi/strapi');

// Whole field names that need their own wording
const LABELS = {
  site: 'Kota / situs',
  key: 'Jenis halaman',
  name: 'Nama',
  title: 'Judul',
  slug: 'Alamat halaman (slug)',
  parent: 'Layanan induk (slug)',
  template: 'Model tampilan',
  variant: 'Varian tampilan',
  order: 'Urutan',
  metaTitle: 'Meta Title (judul di Google)',
  metaDescription: 'Meta Description (deskripsi di Google)',
  metaKeywords: 'Meta Keywords (kata kunci)',
  canonicalUrl: 'Canonical URL (alamat utama)',
  ogTitle: 'OG Title (judul saat dibagikan)',
  ogDescription: 'OG Description (deskripsi saat dibagikan)',
  ogImage: 'OG Image (gambar saat dibagikan)',
  upload: 'Gambar (upload / ganti)',
  alt: 'Keterangan gambar',
  url: 'Link tujuan',
  href: 'Link tujuan',
  waLink: 'WhatsApp (nomor atau link)',
  ga4: 'Google Analytics 4 (ID)',
  gsc: 'Google Search Console (kode verifikasi)',
  gtm: 'Google Tag Manager (ID)',
  microsoftClarity: 'Microsoft Clarity (ID)',
  facebookPixel: 'Meta / Facebook Pixel (ID)',
  ahrefsTag: 'Ahrefs (data-key)',
  semrushTag: 'Semrush (key)',
  jsonLd: 'JSON-LD Schema (khusus tim SEO)',
  permalink: 'Alamat situs live',
  robotsTxt: 'Isi robots.txt (khusus tim SEO)',
  llmsTxt: 'Isi llms.txt (khusus tim SEO)',
  mapEmbedUrl: 'Link peta',
  mapUrl: 'Link peta',
  cta: 'Ajakan (CTA)',
  ul: 'Poin-poin',
  h3: 'Subjudul',
};

// Single words inside camelCase names
const WORDS = {
  hero: 'Hero', title: 'Judul', muted: 'abu-abu', mobile: 'HP', description: 'Deskripsi', eyebrow: 'Label kecil',
  cta: 'CTA', button: 'Tombol', text: 'Teks', url: 'Link', link: 'Link', links: 'Link', image: 'Gambar',
  images: 'Gambar', alt: 'Keterangan gambar', primary: 'utama', secondary: 'kedua', items: 'Daftar', item: 'Item',
  faq: 'FAQ', question: 'Pertanyaan', answer: 'Jawaban', trust: 'Baris kepercayaan', overview: 'Ringkasan',
  scope: 'Lingkup layanan', services: 'Layanan', service: 'Layanan', cards: 'Kartu', card: 'Kartu',
  steps: 'Langkah', process: 'Proses', standards: 'Standar', rows: 'Baris tabel', columns: 'Kolom',
  use: 'Contoh', cases: 'Proyek', featured: 'Unggulan', tools: 'Alat', brief: 'Form singkat', fields: 'Isian form',
  field: 'Isian', form: 'Form', closing: 'Penutup', footer: 'Footer', back: 'Tombol kembali', why: 'Alasan',
  breadcrumb: 'Navigasi atas', sectors: 'Sektor', projects: 'Proyek', work: 'Karya', clients: 'Klien',
  client: 'Klien', logos: 'Logo', logo: 'Logo', stats: 'Angka', who: 'Siapa', we: 'Kami', are: '', disciplines: 'Disiplin',
  testimonials: 'Testimoni', testimonial: 'Testimoni', intro: 'Pembuka', values: 'Nilai', team: 'Tim', caption: 'Keterangan',
  tags: 'Tag', tag: 'Tag', options: 'Pilihan', value: 'Isi awal', label: 'Label', category: 'Kategori', subtitle: 'Subjudul',
  summary: 'Ringkasan', icon: 'Ikon', scroll: 'Geser', hint: 'Petunjuk', coming: 'Segera', soon: 'hadir',
  contact: 'Kontak', legal: 'Legal', message: 'Pesan', sidebar: 'Panel samping', offices: 'Kantor', channels: 'Kanal kontak',
  doc: 'Dokumen', info: 'Info', toc: 'Daftar isi', notice: 'Pemberitahuan', help: 'Bantuan', sections: 'Bagian',
  blocks: 'Isi', related: 'Terkait', code: 'Kode', reference: 'Referensi', note: 'Catatan', popular: 'Halaman populer',
  line: 'Baris', schedule: 'Jadwal', number: 'Nomor', kicker: 'Label atas', short: 'Nama pendek',
  tabs: 'Tab', estimate: 'Perkiraan waktu', success: 'Setelah terkirim', body: 'Isi', reset: 'Tombol ulang',
  submit: 'Tombol kirim', consent: 'Persetujuan', placeholder: 'Teks contoh', prompt: 'Teks ajakan', action: 'Teks tombol',
  attachment: 'Lampiran', location: 'Lokasi', discipline: 'Disiplin', industry: 'Industri', scale: 'Skala', email: 'Email',
  phone: 'Telepon', company: 'Perusahaan', city: 'Kota', address: 'Alamat', before: 'sebelum', highlight: 'ditebalkan',
  after: 'sesudah', anchor: 'ID bagian', heading: 'Subjudul', paragraph: 'Paragraf', bullets: 'Poin-poin', updated: 'Diperbarui',
  effective: 'Berlaku', version: 'Versi', brand: 'Brand', tagline: 'Slogan', copyright: 'Hak cipta',
  wordmark: 'Tulisan besar', whatsapp: 'WhatsApp', project: 'Proyek', dropdown: 'Menu turun', focus: 'Fokus', other: 'Lainnya', socials: 'Media sosial',
  platform: 'Platform', business: 'Bisnis', office: 'Kantor', hours: 'Jam kerja', country: 'Negara', postal: 'Kode pos',
  quote: 'Kutipan', role: 'Jabatan', avatar: 'Foto', section: '', content: 'Isi',
  width: 'Lebar', main: 'Utama', has: 'Punya',
};

const HINTS = {
  metaTitle: 'Judul biru di hasil Google. Maksimal sekitar 60 huruf.',
  metaDescription: 'Teks di bawah judul pada hasil Google. Sekitar 120-160 huruf.',
  metaKeywords: 'Pisahkan dengan koma.',
  canonicalUrl: 'Kosongkan = otomatis. Isi hanya kalau diminta tim SEO.',
  ogTitle: 'Judul di WhatsApp, Facebook, LinkedIn. Kosong = sama dengan judul Google.',
  ogDescription: 'Kosong = sama dengan deskripsi Google.',
  ogImage: 'Ukuran ideal 1200 x 630. Kosong = gambar bawaan.',
  jsonLd: 'Schema tambahan untuk halaman ini. Biarkan kosong: schema dasar dibuat otomatis.',
  site: 'Jangan diubah kecuali membuat situs kota baru.',
  key: 'Menentukan bagian mana yang muncul. Jangan diubah.',
  slug: 'Bagian dari alamat web. Mengubahnya membuat link lama rusak.',
  parent: 'Bagian dari alamat web. Jangan diubah.',
  template: 'Pengaturan desain. Jangan diubah.',
  variant: 'Pengaturan desain. Jangan diubah.',
  url: 'Contoh: /contact atau https://...',
  href: 'Contoh: /contact atau https://...',
  upload: 'Ganti gambar di sini. Kalau kosong, dipakai gambar bawaan.',
  alt: 'Jelaskan isi gambar (untuk Google dan pembaca layar).',
  anchor: 'Dipakai untuk link daftar isi. Huruf kecil tanpa spasi.',
  waLink: 'Contoh: 081234567890. Kalau diisi, tombol WhatsApp muncul di situs.',
  permalink: 'Contoh: https://www.domain.com',
  ga4: 'Format: G-XXXXXXX. Kosongkan kalau belum ada.',
  gtm: 'Format: GTM-XXXXXXX. Kosongkan kalau belum ada.',
};

// Which field titles a row of a repeatable list, in order of preference
const ROW_TITLE = ['title', 'question', 'label', 'name', 'city', 'platform', 'heading', 'text', 'code', 'paragraph'];

function labelFor(field) {
  if (LABELS[field]) return LABELS[field];
  const isList = field.endsWith('Lines');
  const words = (isList ? field.slice(0, -'Lines'.length) : field)
    .replace(/([a-z])([A-Z0-9])/g, '$1 $2')
    .toLowerCase()
    .split(' ')
    .map((w) => WORDS[w] ?? w)
    .filter(Boolean);
  // "heroTitle" -> "Hero · Judul"
  const label = words.length > 1 ? `${words[0]} · ${words.slice(1).join(' ')}` : words[0] || field;
  return label.charAt(0).toUpperCase() + label.slice(1);
}

const SEO_PAIRS = ['metaTitle', 'metaDescription', 'metaKeywords', 'canonicalUrl', 'ogTitle', 'ogDescription'];

// Short fields sit two to a row; everything else takes the full width.
function sizeFor(attribute, name) {
  if (SEO_PAIRS.includes(name)) return 6;
  return ['string', 'email', 'enumeration', 'integer', 'boolean'].includes(attribute.type) ? 6 : 12;
}

function layoutFor(attributes, fields) {
  const rows = [];
  let row = [];
  let used = 0;
  for (const name of fields) {
    const size = sizeFor(attributes[name], name);
    if (used + size > 12) {
      rows.push(row);
      row = [];
      used = 0;
    }
    row.push({ name, size });
    used += size;
  }
  if (row.length) rows.push(row);
  return rows;
}

async function configure(app, model, storeKey) {
  const store = app.store({ type: 'plugin', name: 'content_manager', key: storeKey });
  const config = await store.get();
  if (!config) return false;

  const { attributes } = model;
  const fields = config.layouts.edit.flat().map((cell) => cell.name);
  // Schema order, restricted to the fields the content manager knows and shows.
  const visible = Object.keys(attributes).filter(
    (name) => attributes[name].visible !== false && (fields.includes(name) || config.metadatas[name])
  );

  for (const name of visible) {
    const meta = config.metadatas[name];
    if (!meta) continue;
    const isList = name.endsWith('Lines');
    meta.edit = {
      ...meta.edit,
      label: labelFor(name),
      description: isList ? 'Satu baris = satu item. Tekan Enter untuk item baru.' : HINTS[name] || '',
    };
    meta.list = { ...meta.list, label: labelFor(name) };
  }

  config.layouts.edit = layoutFor(attributes, visible);
  config.layouts.list = config.layouts.list.filter((name) => attributes[name]?.visible !== false);

  const rowTitle = ROW_TITLE.find((name) => attributes[name] && attributes[name].visible !== false);
  if (rowTitle && model.modelType === 'component') config.settings.mainField = rowTitle;

  await store.set({ value: config });
  return true;
}

async function main() {
  const app = await createStrapi(await compileStrapi()).load();
  app.log.level = 'error';
  try {
    // Creates the stored configuration for content types and components that have none yet.
    const manager = app.plugin('content-manager');
    await manager.service('content-types').syncConfigurations();
    await manager.service('components').syncConfigurations();

    let count = 0;
    const missing = [];
    const targets = [
      ...Object.entries(app.contentTypes)
        .filter(([uid]) => uid.startsWith('api::'))
        .map(([uid, model]) => [uid, model, `configuration_content_types::${uid}`]),
      ...Object.entries(app.components).map(([uid, model]) => [uid, model, `configuration_components::${uid}`]),
    ];
    for (const [uid, model, key] of targets) {
      if (await configure(app, model, key)) count++;
      else missing.push(uid);
    }
    console.log(`Configured ${count} edit screens.`);
    if (missing.length) console.warn(`No stored configuration for: ${missing.join(', ')}`);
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
