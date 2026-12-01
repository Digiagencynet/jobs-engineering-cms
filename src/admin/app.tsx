import type { StrapiApp } from '@strapi/strapi/admin';
import { hintFor, labelFor } from './field-labels.mjs';

const isOwnContentType = () => decodeURIComponent(window.location.pathname).includes('/api::');

// The language picked in the locale menu. Strapi keeps the last pick in the address on
// single-language types too; without one, the admin interface language is used. Read from the
// address bar because the i18n hook that runs first does not pass the query on.
const contentLanguage = () =>
  new URLSearchParams(window.location.search).get('plugins[i18n][locale]') ??
  localStorage.getItem('strapi-admin-language') ??
  'en';

// Edit view: field labels and help texts
function translateEditView(args: any) {
  if (!isOwnContentType()) return args;

  const language = contentLanguage();
  const translate = (rows: any[]) =>
    rows.map((row) =>
      row.map((field: any) => ({ ...field, label: labelFor(field.name, language), hint: hintFor(field.name, language) }))
    );
  const { layout } = args;

  return {
    ...args,
    layout: {
      ...layout,
      layout: layout.layout.map(translate),
      components: Object.fromEntries(
        Object.entries<any>(layout.components).map(([uid, component]) => [
          uid,
          { ...component, layout: translate(component.layout) },
        ])
      ),
    },
  };
}

// List view: column titles. Columns added by plugins already carry their own translation.
function translateListView(args: any) {
  if (!isOwnContentType()) return args;

  const language = contentLanguage();
  return {
    ...args,
    displayedHeaders: args.displayedHeaders.map((header: any) =>
      typeof header.label === 'string' ? { ...header, label: labelFor(header.name, language) } : header
    ),
  };
}

export default {
  config: {
    // Lets editors switch Strapi's own buttons and menus to Indonesian in their profile.
    locales: ['id'],
  },
  bootstrap(app: StrapiApp) {
    app.registerHook('Admin/CM/pages/EditView/mutate-edit-view-layout', translateEditView);
    app.registerHook('Admin/CM/pages/ListView/inject-column-in-table', translateListView);
  },
};
