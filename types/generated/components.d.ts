import type { Schema, Struct } from '@strapi/strapi';

export interface ContactChannels extends Struct.ComponentSchema {
  collectionName: 'components_contact_channelss';
  info: {
    displayName: 'Channels';
    icon: 'layout';
  };
  attributes: {
    items: Schema.Attribute.Component<'contact.channels-items', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
  };
}

export interface ContactChannelsItems extends Struct.ComponentSchema {
  collectionName: 'components_contact_channels_itemss';
  info: {
    displayName: 'Channels \u203A Items';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.Enumeration<['linkedin', 'mail']>;
    link: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    title: Schema.Attribute.String;
  };
}

export interface ContactCta extends Struct.ComponentSchema {
  collectionName: 'components_contact_ctas';
  info: {
    displayName: 'Cta';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    primary: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    secondary: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    title: Schema.Attribute.String;
  };
}

export interface ContactForm extends Struct.ComponentSchema {
  collectionName: 'components_contact_forms';
  info: {
    displayName: 'Form';
    icon: 'layout';
  };
  attributes: {
    consent: Schema.Attribute.Component<'contact.form-consent', false> &
      Schema.Attribute.Required;
    fields: Schema.Attribute.Component<'contact.form-fields', false> &
      Schema.Attribute.Required;
    sections: Schema.Attribute.Component<'contact.form-sections', false> &
      Schema.Attribute.Required;
    submit: Schema.Attribute.String;
    success: Schema.Attribute.Component<'contact.form-success', false> &
      Schema.Attribute.Required;
  };
}

export interface ContactFormConsent extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_consents';
  info: {
    displayName: 'Form \u203A Consent';
    icon: 'layout';
  };
  attributes: {
    link: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    text: Schema.Attribute.Text;
  };
}

export interface ContactFormFields extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fieldss';
  info: {
    displayName: 'Form \u203A Fields';
    icon: 'layout';
  };
  attributes: {
    attachment: Schema.Attribute.Component<
      'contact.form-fields-attachment',
      false
    > &
      Schema.Attribute.Required;
    company: Schema.Attribute.Component<'contact.form-fields-company', false> &
      Schema.Attribute.Required;
    discipline: Schema.Attribute.Component<
      'contact.form-fields-discipline',
      false
    > &
      Schema.Attribute.Required;
    email: Schema.Attribute.Component<'contact.form-fields-email', false> &
      Schema.Attribute.Required;
    industry: Schema.Attribute.Component<
      'contact.form-fields-industry',
      false
    > &
      Schema.Attribute.Required;
    location: Schema.Attribute.Component<
      'contact.form-fields-location',
      false
    > &
      Schema.Attribute.Required;
    message: Schema.Attribute.Component<'contact.form-fields-message', false> &
      Schema.Attribute.Required;
    name: Schema.Attribute.Component<'contact.form-fields-name', false> &
      Schema.Attribute.Required;
    phone: Schema.Attribute.Component<'contact.form-fields-phone', false> &
      Schema.Attribute.Required;
    scale: Schema.Attribute.Component<'contact.form-fields-scale', false> &
      Schema.Attribute.Required;
  };
}

export interface ContactFormFieldsAttachment extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_attachments';
  info: {
    displayName: 'Form \u203A Fields \u203A Attachment';
    icon: 'layout';
  };
  attributes: {
    action: Schema.Attribute.String;
    hint: Schema.Attribute.Text;
    label: Schema.Attribute.String;
    prompt: Schema.Attribute.String;
    touchPrompt: Schema.Attribute.Text;
  };
}

export interface ContactFormFieldsCompany extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_companys';
  info: {
    displayName: 'Form \u203A Fields \u203A Company';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    placeholder: Schema.Attribute.String;
  };
}

export interface ContactFormFieldsDiscipline extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_disciplines';
  info: {
    displayName: 'Form \u203A Fields \u203A Discipline';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    optionsLines: Schema.Attribute.Text;
  };
}

export interface ContactFormFieldsEmail extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_emails';
  info: {
    displayName: 'Form \u203A Fields \u203A Email';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    placeholder: Schema.Attribute.String;
  };
}

export interface ContactFormFieldsIndustry extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_industrys';
  info: {
    displayName: 'Form \u203A Fields \u203A Industry';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    optionsLines: Schema.Attribute.Text;
  };
}

export interface ContactFormFieldsLocation extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_locations';
  info: {
    displayName: 'Form \u203A Fields \u203A Location';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    placeholder: Schema.Attribute.String;
  };
}

export interface ContactFormFieldsMessage extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_messages';
  info: {
    displayName: 'Form \u203A Fields \u203A Message';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    placeholder: Schema.Attribute.String;
  };
}

export interface ContactFormFieldsName extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_names';
  info: {
    displayName: 'Form \u203A Fields \u203A Name';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    placeholder: Schema.Attribute.String;
  };
}

export interface ContactFormFieldsPhone extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_phones';
  info: {
    displayName: 'Form \u203A Fields \u203A Phone';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    placeholder: Schema.Attribute.String;
  };
}

export interface ContactFormFieldsScale extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_fields_scales';
  info: {
    displayName: 'Form \u203A Fields \u203A Scale';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    optionsLines: Schema.Attribute.Text;
  };
}

export interface ContactFormSections extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_sectionss';
  info: {
    displayName: 'Form \u203A Sections';
    icon: 'layout';
  };
  attributes: {
    contact: Schema.Attribute.String;
    message: Schema.Attribute.String;
    project: Schema.Attribute.String;
  };
}

export interface ContactFormSuccess extends Struct.ComponentSchema {
  collectionName: 'components_contact_form_successs';
  info: {
    displayName: 'Form \u203A Success';
    icon: 'layout';
  };
  attributes: {
    body: Schema.Attribute.Text;
    reset: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface ContactHero extends Struct.ComponentSchema {
  collectionName: 'components_contact_heros';
  info: {
    displayName: 'Hero';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface ContactOffices extends Struct.ComponentSchema {
  collectionName: 'components_contact_officess';
  info: {
    displayName: 'Offices';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    emailLabel: Schema.Attribute.String;
    items: Schema.Attribute.Component<'contact.offices-items', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    phoneLabel: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface ContactOfficesItems extends Struct.ComponentSchema {
  collectionName: 'components_contact_offices_itemss';
  info: {
    displayName: 'Offices \u203A Items';
    icon: 'layout';
  };
  attributes: {
    address: Schema.Attribute.Text;
    city: Schema.Attribute.String;
    email: Schema.Attribute.String;
    image: Schema.Attribute.Component<'content.image', false> &
      Schema.Attribute.Required;
    phone: Schema.Attribute.String;
  };
}

export interface ContactSidebar extends Struct.ComponentSchema {
  collectionName: 'components_contact_sidebars';
  info: {
    displayName: 'Sidebar';
    icon: 'layout';
  };
  attributes: {
    steps: Schema.Attribute.Component<'contact.sidebar-steps', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
  };
}

export interface ContactSidebarSteps extends Struct.ComponentSchema {
  collectionName: 'components_contact_sidebar_stepss';
  info: {
    displayName: 'Sidebar \u203A Steps';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface ContentButton extends Struct.ComponentSchema {
  collectionName: 'components_content_buttons';
  info: {
    displayName: 'Tombol / Link';
    icon: 'cursor';
  };
  attributes: {
    text: Schema.Attribute.String;
    url: Schema.Attribute.String;
  };
}

export interface ContentFooterLink extends Struct.ComponentSchema {
  collectionName: 'components_content_footer_links';
  info: {
    displayName: 'Link Footer';
    icon: 'link';
  };
  attributes: {
    href: Schema.Attribute.String;
    name: Schema.Attribute.String;
  };
}

export interface ContentIcon extends Struct.ComponentSchema {
  collectionName: 'components_content_icons';
  info: {
    displayName: 'Ikon';
    icon: 'picture';
  };
  attributes: {
    filePath: Schema.Attribute.String;
    upload: Schema.Attribute.Media<'images'>;
  };
}

export interface ContentImage extends Struct.ComponentSchema {
  collectionName: 'components_content_images';
  info: {
    displayName: 'Gambar';
    icon: 'picture';
  };
  attributes: {
    alt: Schema.Attribute.String;
    filePath: Schema.Attribute.String;
    mobileUrl: Schema.Attribute.String;
    upload: Schema.Attribute.Media<'images'>;
  };
}

export interface ContentNamedLink extends Struct.ComponentSchema {
  collectionName: 'components_content_named_links';
  info: {
    displayName: 'Link';
    icon: 'link';
  };
  attributes: {
    name: Schema.Attribute.String;
    url: Schema.Attribute.String;
  };
}

export interface ContentSpecRow extends Struct.ComponentSchema {
  collectionName: 'components_content_spec_rows';
  info: {
    displayName: 'Baris Tabel';
    icon: 'bulletList';
  };
  attributes: {
    code: Schema.Attribute.String;
    description: Schema.Attribute.Text;
  };
}

export interface DetailBlock extends Struct.ComponentSchema {
  collectionName: 'components_detail_block';
  info: {
    displayName: 'Project Detail \u203A Story block';
    icon: 'layout';
  };
  attributes: {
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface DetailCta extends Struct.ComponentSchema {
  collectionName: 'components_detail_cta';
  info: {
    displayName: 'Project Detail \u203A Closing banner';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    primary: Schema.Attribute.Component<'content.button', false>;
    secondary: Schema.Attribute.Component<'content.button', false>;
    title: Schema.Attribute.String;
  };
}

export interface DetailDiscipline extends Struct.ComponentSchema {
  collectionName: 'components_detail_discipline';
  info: {
    displayName: 'Project Detail \u203A Discipline card';
    icon: 'layout';
  };
  attributes: {
    icon: Schema.Attribute.Component<'content.icon', false>;
    linkText: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String;
    url: Schema.Attribute.String;
  };
}

export interface DetailDisciplines extends Struct.ComponentSchema {
  collectionName: 'components_detail_disciplines';
  info: {
    displayName: 'Project Detail \u203A Disciplines';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'detail.discipline', true>;
    title: Schema.Attribute.String;
    titleMuted: Schema.Attribute.String;
  };
}

export interface DetailFact extends Struct.ComponentSchema {
  collectionName: 'components_detail_fact';
  info: {
    displayName: 'Project Detail \u203A Fact';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    value: Schema.Attribute.String;
  };
}

export interface DetailGallery extends Struct.ComponentSchema {
  collectionName: 'components_detail_gallery';
  info: {
    displayName: 'Project Detail \u203A Gallery';
    icon: 'layout';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    photos: Schema.Attribute.Component<'detail.photo', true>;
    title: Schema.Attribute.String;
  };
}

export interface DetailHero extends Struct.ComponentSchema {
  collectionName: 'components_detail_hero';
  info: {
    displayName: 'Project Detail \u203A Hero';
    icon: 'layout';
  };
  attributes: {
    currentText: Schema.Attribute.String;
    delivered: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    homeText: Schema.Attribute.String;
    image: Schema.Attribute.Component<'content.image', false>;
    location: Schema.Attribute.String;
    projectsText: Schema.Attribute.String;
    tagsLines: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface DetailOutcome extends Struct.ComponentSchema {
  collectionName: 'components_detail_outcome';
  info: {
    displayName: 'Project Detail \u203A Outcome';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    pointsLines: Schema.Attribute.Text;
    quote: Schema.Attribute.Component<'detail.quote', false>;
    title: Schema.Attribute.String;
    titleAccent: Schema.Attribute.String;
  };
}

export interface DetailPhoto extends Struct.ComponentSchema {
  collectionName: 'components_detail_photo';
  info: {
    displayName: 'Project Detail \u203A Photo';
    icon: 'layout';
  };
  attributes: {
    caption: Schema.Attribute.String;
    image: Schema.Attribute.Component<'content.image', false>;
  };
}

export interface DetailQuote extends Struct.ComponentSchema {
  collectionName: 'components_detail_quote';
  info: {
    displayName: 'Project Detail \u203A Quote';
    icon: 'layout';
  };
  attributes: {
    company: Schema.Attribute.String;
    initials: Schema.Attribute.String;
    name: Schema.Attribute.String;
    role: Schema.Attribute.String;
    text: Schema.Attribute.Text;
  };
}

export interface DetailRelated extends Struct.ComponentSchema {
  collectionName: 'components_detail_related';
  info: {
    displayName: 'Project Detail \u203A Related work';
    icon: 'layout';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'detail.related-item', true>;
    linkText: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface DetailRelatedItem extends Struct.ComponentSchema {
  collectionName: 'components_detail_related_item';
  info: {
    displayName: 'Project Detail \u203A Related project';
    icon: 'layout';
  };
  attributes: {
    slug: Schema.Attribute.String;
    tagsLines: Schema.Attribute.Text;
  };
}

export interface DetailStory extends Struct.ComponentSchema {
  collectionName: 'components_detail_story';
  info: {
    displayName: 'Project Detail \u203A Story';
    icon: 'layout';
  };
  attributes: {
    blocks: Schema.Attribute.Component<'detail.block', true>;
    eyebrow: Schema.Attribute.String;
    intro: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface InsightsAuthor extends Struct.ComponentSchema {
  collectionName: 'components_insights_author';
  info: {
    displayName: 'Insights \u203A Author';
    icon: 'layout';
  };
  attributes: {
    bio: Schema.Attribute.Text;
    company: Schema.Attribute.String;
    initials: Schema.Attribute.String;
    name: Schema.Attribute.String;
    role: Schema.Attribute.String;
    shortName: Schema.Attribute.String;
  };
}

export interface InsightsChip extends Struct.ComponentSchema {
  collectionName: 'components_insights_chip';
  info: {
    displayName: 'Insights \u203A Category button';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    topic: Schema.Attribute.String;
  };
}

export interface InsightsDetail extends Struct.ComponentSchema {
  collectionName: 'components_insights_detail';
  info: {
    displayName: 'Insights \u203A Article page texts';
    icon: 'layout';
  };
  attributes: {
    authorEyebrow: Schema.Attribute.String;
    authorLink: Schema.Attribute.String;
    copied: Schema.Attribute.String;
    ctaButton: Schema.Attribute.Component<'content.button', false>;
    ctaDescription: Schema.Attribute.Text;
    ctaEyebrow: Schema.Attribute.String;
    ctaTitle: Schema.Attribute.String;
    homeText: Schema.Attribute.String;
    insightsText: Schema.Attribute.String;
    relatedEyebrow: Schema.Attribute.String;
    relatedTitle: Schema.Attribute.String;
    shareText: Schema.Attribute.String;
  };
}

export interface InsightsFeatured extends Struct.ComponentSchema {
  collectionName: 'components_insights_featured';
  info: {
    displayName: 'Insights \u203A Featured block';
    icon: 'layout';
  };
  attributes: {
    byText: Schema.Attribute.String;
    label: Schema.Attribute.String;
    linkText: Schema.Attribute.String;
  };
}

export interface InsightsFilters extends Struct.ComponentSchema {
  collectionName: 'components_insights_filters';
  info: {
    displayName: 'Insights \u203A Filter bar';
    icon: 'layout';
  };
  attributes: {
    all: Schema.Attribute.String;
    byText: Schema.Attribute.String;
    chips: Schema.Attribute.Component<'insights.chip', true>;
    empty: Schema.Attribute.String;
    latest: Schema.Attribute.String;
    loadMore: Schema.Attribute.String;
    oldest: Schema.Attribute.String;
    readText: Schema.Attribute.String;
    showing: Schema.Attribute.String;
    sortLabel: Schema.Attribute.String;
  };
}

export interface InsightsHero extends Struct.ComponentSchema {
  collectionName: 'components_insights_hero';
  info: {
    displayName: 'Insights \u203A Hero';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    note: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface InsightsSubscribe extends Struct.ComponentSchema {
  collectionName: 'components_insights_subscribe';
  info: {
    displayName: 'Insights \u203A Subscribe box';
    icon: 'layout';
  };
  attributes: {
    button: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    placeholder: Schema.Attribute.String;
    privacy: Schema.Attribute.Component<'content.button', false>;
    success: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface LegalCta extends Struct.ComponentSchema {
  collectionName: 'components_legal_ctas';
  info: {
    displayName: 'Cta';
    icon: 'layout';
  };
  attributes: {
    button: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface LegalHelp extends Struct.ComponentSchema {
  collectionName: 'components_legal_helps';
  info: {
    displayName: 'Help';
    icon: 'layout';
  };
  attributes: {
    email: Schema.Attribute.String;
    text: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface LegalMeta extends Struct.ComponentSchema {
  collectionName: 'components_legal_metas';
  info: {
    displayName: 'Meta';
    icon: 'layout';
  };
  attributes: {
    effective: Schema.Attribute.String;
    updated: Schema.Attribute.String;
    version: Schema.Attribute.String;
  };
}

export interface LegalRelated extends Struct.ComponentSchema {
  collectionName: 'components_legal_relateds';
  info: {
    displayName: 'Related';
    icon: 'layout';
  };
  attributes: {
    cards: Schema.Attribute.Component<'legal.related-cards', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface LegalRelatedCards extends Struct.ComponentSchema {
  collectionName: 'components_legal_related_cardss';
  info: {
    displayName: 'Related \u203A Cards';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.Enumeration<['cookie', 'doc']>;
    link: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    title: Schema.Attribute.String;
  };
}

export interface LegalSections extends Struct.ComponentSchema {
  collectionName: 'components_legal_sectionss';
  info: {
    displayName: 'Sections';
    icon: 'layout';
  };
  attributes: {
    anchor: Schema.Attribute.String;
    blocks: Schema.Attribute.Component<'legal.sections-blocks', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
  };
}

export interface LegalSectionsBlocks extends Struct.ComponentSchema {
  collectionName: 'components_legal_sections_blockss';
  info: {
    displayName: 'Sections \u203A Blocks';
    icon: 'layout';
  };
  attributes: {
    bulletsLines: Schema.Attribute.Text;
    contact: Schema.Attribute.Component<'legal.sections-blocks-contact', true>;
    heading: Schema.Attribute.String;
    paragraph: Schema.Attribute.Text;
  };
}

export interface LegalSectionsBlocksContact extends Struct.ComponentSchema {
  collectionName: 'components_legal_sections_blocks_contacts';
  info: {
    displayName: 'Sections \u203A Blocks \u203A Contact';
    icon: 'layout';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
    value: Schema.Attribute.String;
  };
}

export interface MessageContactLine extends Struct.ComponentSchema {
  collectionName: 'components_message_contact_lines';
  info: {
    displayName: 'Contact Line';
    icon: 'layout';
  };
  attributes: {
    after: Schema.Attribute.String;
    before: Schema.Attribute.String;
    highlight: Schema.Attribute.String;
  };
}

export interface MessagePopular extends Struct.ComponentSchema {
  collectionName: 'components_message_populars';
  info: {
    displayName: 'Popular';
    icon: 'layout';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'message.popular-items', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
  };
}

export interface MessagePopularItems extends Struct.ComponentSchema {
  collectionName: 'components_message_popular_itemss';
  info: {
    displayName: 'Popular \u203A Items';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    title: Schema.Attribute.String;
    url: Schema.Attribute.String;
  };
}

export interface ProjectsCta extends Struct.ComponentSchema {
  collectionName: 'components_projects_ctas';
  info: {
    displayName: 'Projects \u203A CTA';
    icon: 'layout';
  };
  attributes: {
    button: Schema.Attribute.Component<'content.button', false>;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    form: Schema.Attribute.Component<'projects.cta-form', false>;
    title: Schema.Attribute.String;
  };
}

export interface ProjectsCtaForm extends Struct.ComponentSchema {
  collectionName: 'components_projects_cta_forms';
  info: {
    displayName: 'CTA \u203A Form';
    icon: 'layout';
  };
  attributes: {
    fields: Schema.Attribute.Component<'projects.cta-form-fields', true>;
    submit: Schema.Attribute.String;
    success: Schema.Attribute.String;
    textarea: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface ProjectsCtaFormFields extends Struct.ComponentSchema {
  collectionName: 'components_projects_cta_form_fieldss';
  info: {
    displayName: 'CTA form \u203A Fields';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    name: Schema.Attribute.String;
    optionsLines: Schema.Attribute.Text;
  };
}

export interface ProjectsFilters extends Struct.ComponentSchema {
  collectionName: 'components_projects_filterss';
  info: {
    displayName: 'Projects \u203A Filters';
    icon: 'layout';
  };
  attributes: {
    active: Schema.Attribute.String;
    all: Schema.Attribute.String;
    clearAll: Schema.Attribute.String;
    discipline: Schema.Attribute.String;
    empty: Schema.Attribute.String;
    gridView: Schema.Attribute.String;
    listView: Schema.Attribute.String;
    region: Schema.Attribute.String;
    sector: Schema.Attribute.String;
    showing: Schema.Attribute.String;
  };
}

export interface ProjectsHero extends Struct.ComponentSchema {
  collectionName: 'components_projects_heros';
  info: {
    displayName: 'Projects \u203A Hero';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    statsLines: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface ProjectsItem extends Struct.ComponentSchema {
  collectionName: 'components_projects_items';
  info: {
    displayName: 'Projects \u203A Project';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    discipline: Schema.Attribute.String;
    image: Schema.Attribute.Component<'content.image', false> &
      Schema.Attribute.Required;
    location: Schema.Attribute.String;
    region: Schema.Attribute.String;
    sector: Schema.Attribute.String;
    slug: Schema.Attribute.String;
    tagsLines: Schema.Attribute.Text;
    title: Schema.Attribute.String;
    titleNowrap: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    year: Schema.Attribute.String;
  };
}

export interface ProjectsSpotlight extends Struct.ComponentSchema {
  collectionName: 'components_projects_spotlights';
  info: {
    displayName: 'Projects \u203A Spotlight';
    icon: 'layout';
  };
  attributes: {
    cta: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    discipline: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    facts: Schema.Attribute.Component<'projects.spotlight-facts', true>;
    image: Schema.Attribute.Component<'content.image', false> &
      Schema.Attribute.Required;
    location: Schema.Attribute.String;
    projectTitle: Schema.Attribute.String;
    slug: Schema.Attribute.String;
    tagsLines: Schema.Attribute.Text;
    title: Schema.Attribute.String;
    titleMuted: Schema.Attribute.String;
  };
}

export interface ProjectsSpotlightFacts extends Struct.ComponentSchema {
  collectionName: 'components_projects_spotlight_factss';
  info: {
    displayName: 'Spotlight \u203A Facts';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String;
    small: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    value: Schema.Attribute.String;
  };
}

export interface ServiceFooter extends Struct.ComponentSchema {
  collectionName: 'components_service_footers';
  info: {
    displayName: 'Footer';
    icon: 'layout';
  };
  attributes: {
    back: Schema.Attribute.Component<'content.button', false>;
    columns: Schema.Attribute.Component<'service.footer-columns', true>;
    image: Schema.Attribute.Component<'service.footer-image', false>;
    servicesTitle: Schema.Attribute.String;
    tagline: Schema.Attribute.Text;
  };
}

export interface ServiceFooterColumns extends Struct.ComponentSchema {
  collectionName: 'components_service_footer_columnss';
  info: {
    displayName: 'Footer \u203A Columns';
    icon: 'layout';
  };
  attributes: {
    links: Schema.Attribute.Component<'content.footer-link', true>;
    title: Schema.Attribute.String;
  };
}

export interface ServiceFooterImage extends Struct.ComponentSchema {
  collectionName: 'components_service_footer_images';
  info: {
    displayName: 'Footer \u203A Image';
    icon: 'picture';
  };
  attributes: {
    alt: Schema.Attribute.String;
    filePath: Schema.Attribute.String;
    mobile: Schema.Attribute.Boolean;
    upload: Schema.Attribute.Media<'images'>;
  };
}

export interface SharedBriefField extends Struct.ComponentSchema {
  collectionName: 'components_shared_brief_fields';
  info: {
    displayName: 'Brief Field';
    icon: 'layout';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    options: Schema.Attribute.JSON;
    optionsLines: Schema.Attribute.Text;
    value: Schema.Attribute.String;
  };
}

export interface SharedClientLogo extends Struct.ComponentSchema {
  collectionName: 'components_shared_client_logos';
  info: {
    displayName: 'Client Logo';
    icon: 'picture';
  };
  attributes: {
    logo: Schema.Attribute.Media<'images'>;
    logoAlt: Schema.Attribute.String;
    name: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedFaqItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_faq_items';
  info: {
    displayName: 'FAQ Item';
    icon: 'question';
  };
  attributes: {
    answer: Schema.Attribute.Text & Schema.Attribute.Required;
    question: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedFooterColumn extends Struct.ComponentSchema {
  collectionName: 'components_shared_footer_columns';
  info: {
    displayName: 'Footer Column';
    icon: 'layout';
  };
  attributes: {
    href: Schema.Attribute.String;
    label: Schema.Attribute.String;
    links: Schema.Attribute.Component<'shared.nav-link', true>;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedNavLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_nav_links';
  info: {
    displayName: 'Nav Link';
    icon: 'link';
  };
  attributes: {
    hasDropdown: Schema.Attribute.Boolean & Schema.Attribute.DefaultTo<false>;
    href: Schema.Attribute.String & Schema.Attribute.Required;
    icon: Schema.Attribute.String;
    name: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedProject extends Struct.ComponentSchema {
  collectionName: 'components_shared_projects';
  info: {
    displayName: 'Project';
    icon: 'briefcase';
  };
  attributes: {
    category: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    tags: Schema.Attribute.JSON;
    tagsLines: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String;
  };
}

export interface SharedScopeItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_scope_items';
  info: {
    description: 'Numbered service in a Service page scope list';
    displayName: 'Scope item';
  };
  attributes: {
    ctaText: Schema.Attribute.String;
    ctaUrl: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.String;
    summary: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedSector extends Struct.ComponentSchema {
  collectionName: 'components_shared_sectors';
  info: {
    description: 'Home \u2192 Sektor yang Kami Layani tab (Figma 563:240)';
    displayName: 'Sector';
    icon: 'layer';
  };
  attributes: {
    ctaText: Schema.Attribute.String;
    ctaUrl: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    name: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedServiceCard extends Struct.ComponentSchema {
  collectionName: 'components_shared_service_cards';
  info: {
    description: 'Home \u2192 Layanan Kami card (Figma 563:148)';
    displayName: 'Service Card';
    icon: 'briefcase';
  };
  attributes: {
    comingSoon: Schema.Attribute.String;
    ctaText: Schema.Attribute.String;
    ctaUrl: Schema.Attribute.String;
    description: Schema.Attribute.Text;
    image: Schema.Attribute.Media<'images'>;
    imageAlt: Schema.Attribute.String;
    subtitle: Schema.Attribute.String;
    tags: Schema.Attribute.JSON;
    tagsLines: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedSocialLink extends Struct.ComponentSchema {
  collectionName: 'components_shared_social_links';
  info: {
    displayName: 'Social Link';
    icon: 'globe';
  };
  attributes: {
    platform: Schema.Attribute.String & Schema.Attribute.Required;
    url: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedStat extends Struct.ComponentSchema {
  collectionName: 'components_shared_stats';
  info: {
    displayName: 'Stat';
    icon: 'chart-bar';
  };
  attributes: {
    label: Schema.Attribute.String & Schema.Attribute.Required;
    value: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SharedTestimonial extends Struct.ComponentSchema {
  collectionName: 'components_shared_testimonials';
  info: {
    displayName: 'Testimonial';
    icon: 'quote';
  };
  attributes: {
    avatar: Schema.Attribute.Media<'images'>;
    avatarAlt: Schema.Attribute.String;
    name: Schema.Attribute.String & Schema.Attribute.Required;
    quote: Schema.Attribute.Text & Schema.Attribute.Required;
    role: Schema.Attribute.String;
  };
}

export interface SharedValueItem extends Struct.ComponentSchema {
  collectionName: 'components_shared_value_items';
  info: {
    description: "About page 'Our values' row: title + one-line description.";
    displayName: 'Value Item';
    icon: 'star';
  };
  attributes: {
    description: Schema.Attribute.Text;
    title: Schema.Attribute.String & Schema.Attribute.Required;
  };
}

export interface SubCta extends Struct.ComponentSchema {
  collectionName: 'components_sub_ctas';
  info: {
    displayName: 'Cta';
    icon: 'layout';
  };
  attributes: {
    brief: Schema.Attribute.Component<'sub.cta-brief', false> &
      Schema.Attribute.Required;
    cta: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    form: Schema.Attribute.Component<'sub.cta-form', false> &
      Schema.Attribute.Required;
    image: Schema.Attribute.Component<'content.image', false> &
      Schema.Attribute.Required;
    title: Schema.Attribute.String;
    titleMuted: Schema.Attribute.String;
    titleNowrap: Schema.Attribute.Boolean;
  };
}

export interface SubCtaBrief extends Struct.ComponentSchema {
  collectionName: 'components_sub_cta_briefs';
  info: {
    displayName: 'Cta \u203A Brief';
    icon: 'layout';
  };
  attributes: {
    fields: Schema.Attribute.Component<'shared.brief-field', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
  };
}

export interface SubCtaForm extends Struct.ComponentSchema {
  collectionName: 'components_sub_cta_forms';
  info: {
    displayName: 'Cta \u203A Form';
    icon: 'layout';
  };
  attributes: {
    buttonText: Schema.Attribute.String;
  };
}

export interface SubFaq extends Struct.ComponentSchema {
  collectionName: 'components_sub_faqs';
  info: {
    displayName: 'Faq';
    icon: 'layout';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'shared.faq-item', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
  };
}

export interface SubFooter extends Struct.ComponentSchema {
  collectionName: 'components_sub_footers';
  info: {
    displayName: 'Footer';
    icon: 'layout';
  };
  attributes: {
    back: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    bg: Schema.Attribute.String;
    columns: Schema.Attribute.Component<'sub.footer-columns', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    copyright: Schema.Attribute.String;
    image: Schema.Attribute.Component<'content.image', false> &
      Schema.Attribute.Required;
    legal: Schema.Attribute.Component<'content.footer-link', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    tagline: Schema.Attribute.Text;
  };
}

export interface SubFooterColumns extends Struct.ComponentSchema {
  collectionName: 'components_sub_footer_columnss';
  info: {
    displayName: 'Footer \u203A Columns';
    icon: 'layout';
  };
  attributes: {
    links: Schema.Attribute.Component<'content.footer-link', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
  };
}

export interface SubHero extends Struct.ComponentSchema {
  collectionName: 'components_sub_heros';
  info: {
    displayName: 'Hero';
    icon: 'layout';
  };
  attributes: {
    bgMobile: Schema.Attribute.String;
    breadcrumb: Schema.Attribute.Component<'content.button', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    description: Schema.Attribute.Text;
    descriptionMaxWidth: Schema.Attribute.String;
    eyebrow: Schema.Attribute.String;
    images: Schema.Attribute.Component<'content.image', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    primaryButton: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    secondaryButton: Schema.Attribute.Component<'content.button', false> &
      Schema.Attribute.Required;
    title: Schema.Attribute.Text;
    titleCompact: Schema.Attribute.Boolean;
  };
}

export interface SubProcess extends Struct.ComponentSchema {
  collectionName: 'components_sub_processs';
  info: {
    displayName: 'Process';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    line: Schema.Attribute.String;
    steps: Schema.Attribute.Component<'sub.process-steps', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
    titleWrap: Schema.Attribute.Boolean;
  };
}

export interface SubProcessSteps extends Struct.ComponentSchema {
  collectionName: 'components_sub_process_stepss';
  info: {
    displayName: 'Process \u203A Steps';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    estimate: Schema.Attribute.String;
    title: Schema.Attribute.Text;
  };
}

export interface SubScope extends Struct.ComponentSchema {
  collectionName: 'components_sub_scopes';
  info: {
    displayName: 'Scope';
    icon: 'layout';
  };
  attributes: {
    cards: Schema.Attribute.Component<'sub.scope-cards', true>;
    columns: Schema.Attribute.Integer;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    tabs: Schema.Attribute.Component<'sub.scope-tabs', true>;
    title: Schema.Attribute.String;
    titleWrap: Schema.Attribute.Boolean;
  };
}

export interface SubScopeCards extends Struct.ComponentSchema {
  collectionName: 'components_sub_scope_cardss';
  info: {
    displayName: 'Scope \u203A Cards';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.Component<'content.icon', false> &
      Schema.Attribute.Required;
    title: Schema.Attribute.String;
  };
}

export interface SubScopeTabs extends Struct.ComponentSchema {
  collectionName: 'components_sub_scope_tabss';
  info: {
    displayName: 'Scope \u203A Tabs';
    icon: 'layout';
  };
  attributes: {
    items: Schema.Attribute.Component<'sub.scope-tabs-items', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    kicker: Schema.Attribute.String;
    label: Schema.Attribute.String;
    number: Schema.Attribute.String;
    short: Schema.Attribute.String;
    tag: Schema.Attribute.String;
  };
}

export interface SubScopeTabsItems extends Struct.ComponentSchema {
  collectionName: 'components_sub_scope_tabs_itemss';
  info: {
    displayName: 'Scope \u203A Tabs \u203A Items';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    title: Schema.Attribute.String;
  };
}

export interface SubServices extends Struct.ComponentSchema {
  collectionName: 'components_sub_servicess';
  info: {
    displayName: 'Services';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'sub.services-items', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
  };
}

export interface SubServicesItems extends Struct.ComponentSchema {
  collectionName: 'components_sub_services_itemss';
  info: {
    displayName: 'Services \u203A Items';
    icon: 'layout';
  };
  attributes: {
    cta: Schema.Attribute.Component<'content.button', false>;
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.Enumeration<
      [
        'chart',
        'columns',
        'concrete',
        'doc',
        'drawing',
        'drop',
        'pier',
        'piles',
        'pulse',
        'scan',
        'search',
        'shield',
        'steel',
        'sun',
        'trend',
        'wrench',
      ]
    >;
    title: Schema.Attribute.String;
  };
}

export interface SubStandards extends Struct.ComponentSchema {
  collectionName: 'components_sub_standardss';
  info: {
    displayName: 'Standards';
    icon: 'layout';
  };
  attributes: {
    bleed: Schema.Attribute.Boolean;
    codeWidth: Schema.Attribute.Integer;
    columnsLines: Schema.Attribute.Text;
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    inset: Schema.Attribute.Boolean;
    rows: Schema.Attribute.Component<'content.spec-row', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
    titleWrap: Schema.Attribute.Boolean;
  };
}

export interface SubTools extends Struct.ComponentSchema {
  collectionName: 'components_sub_toolss';
  info: {
    displayName: 'Tools';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'sub.tools-items', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
    titleWrap: Schema.Attribute.Boolean;
  };
}

export interface SubToolsItems extends Struct.ComponentSchema {
  collectionName: 'components_sub_tools_itemss';
  info: {
    displayName: 'Tools \u203A Items';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.Enumeration<
      [
        '/images/services/drainase-banjir/icons/tool-1.png',
        '/images/services/drainase-banjir/icons/tool-2.png',
        '/images/services/drainase-banjir/icons/tool-3.png',
        '/images/services/drainase-banjir/icons/tool-4.png',
        '/images/services/jalan-infrastruktur/icons/tool-1.png',
        '/images/services/jalan-infrastruktur/icons/tool-2.png',
        '/images/services/jalan-infrastruktur/icons/tool-3.png',
        '/images/services/jalan-infrastruktur/icons/tool-4.png',
        '/images/services/jalan-infrastruktur/icons/tool-5.png',
        '/images/services/mep-konstruksi/icons/tool-1.png',
        '/images/services/mep-konstruksi/icons/tool-2.png',
        '/images/services/mep-konstruksi/icons/tool-3.png',
        '/images/services/mep-konstruksi/icons/tool-4.png',
        '/images/services/pondasi-tanah/icons/tool-1.svg',
        '/images/services/pondasi-tanah/icons/tool-2.svg',
        '/images/services/pondasi-tanah/icons/tool-3.svg',
        '/images/services/pondasi-tanah/icons/tool-4.svg',
        '/images/services/pondasi-tanah/icons/tool-5.svg',
        '/images/services/pondasi-tanah/icons/tool-6.svg',
        '/images/services/tanah-retaining-wall/icons/tool-1.png',
        '/images/services/tanah-retaining-wall/icons/tool-2.png',
        '/images/services/tanah-retaining-wall/icons/tool-3.png',
        '/images/services/tanah-retaining-wall/icons/tool-4.png',
        'chart',
        'doc',
        'drawing',
        'drop',
        'piles',
        'pulse',
        'scan',
        'search',
        'shield',
        'thermo',
        'trend',
      ]
    >;
    title: Schema.Attribute.String;
  };
}

export interface SubUseCases extends Struct.ComponentSchema {
  collectionName: 'components_sub_use_casess';
  info: {
    displayName: 'Use Cases';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    eyebrow: Schema.Attribute.String;
    featured: Schema.Attribute.Component<'sub.use-cases-featured', false>;
    items: Schema.Attribute.Component<'sub.use-cases-items', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    mobileCompact: Schema.Attribute.Boolean;
    title: Schema.Attribute.String;
    titleWrap: Schema.Attribute.Boolean;
  };
}

export interface SubUseCasesFeatured extends Struct.ComponentSchema {
  collectionName: 'components_sub_use_cases_featureds';
  info: {
    displayName: 'Use Cases \u203A Featured';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    image: Schema.Attribute.Component<'content.image', false> &
      Schema.Attribute.Required;
    tag: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface SubUseCasesItems extends Struct.ComponentSchema {
  collectionName: 'components_sub_use_cases_itemss';
  info: {
    displayName: 'Use Cases \u203A Items';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    image: Schema.Attribute.Component<'content.image', false> &
      Schema.Attribute.Required;
    number: Schema.Attribute.String;
    title: Schema.Attribute.String;
  };
}

export interface SubWhy extends Struct.ComponentSchema {
  collectionName: 'components_sub_whys';
  info: {
    displayName: 'Why';
    icon: 'layout';
  };
  attributes: {
    eyebrow: Schema.Attribute.String;
    items: Schema.Attribute.Component<'sub.why-items', true> &
      Schema.Attribute.Required &
      Schema.Attribute.SetMinMax<
        {
          min: 1;
        },
        number
      >;
    title: Schema.Attribute.String;
  };
}

export interface SubWhyItems extends Struct.ComponentSchema {
  collectionName: 'components_sub_why_itemss';
  info: {
    displayName: 'Why \u203A Items';
    icon: 'layout';
  };
  attributes: {
    description: Schema.Attribute.Text;
    icon: Schema.Attribute.Enumeration<['calc', 'doc', 'engineer', 'shield']>;
    title: Schema.Attribute.String;
  };
}

declare module '@strapi/strapi' {
  export namespace Public {
    export interface ComponentSchemas {
      'contact.channels': ContactChannels;
      'contact.channels-items': ContactChannelsItems;
      'contact.cta': ContactCta;
      'contact.form': ContactForm;
      'contact.form-consent': ContactFormConsent;
      'contact.form-fields': ContactFormFields;
      'contact.form-fields-attachment': ContactFormFieldsAttachment;
      'contact.form-fields-company': ContactFormFieldsCompany;
      'contact.form-fields-discipline': ContactFormFieldsDiscipline;
      'contact.form-fields-email': ContactFormFieldsEmail;
      'contact.form-fields-industry': ContactFormFieldsIndustry;
      'contact.form-fields-location': ContactFormFieldsLocation;
      'contact.form-fields-message': ContactFormFieldsMessage;
      'contact.form-fields-name': ContactFormFieldsName;
      'contact.form-fields-phone': ContactFormFieldsPhone;
      'contact.form-fields-scale': ContactFormFieldsScale;
      'contact.form-sections': ContactFormSections;
      'contact.form-success': ContactFormSuccess;
      'contact.hero': ContactHero;
      'contact.offices': ContactOffices;
      'contact.offices-items': ContactOfficesItems;
      'contact.sidebar': ContactSidebar;
      'contact.sidebar-steps': ContactSidebarSteps;
      'content.button': ContentButton;
      'content.footer-link': ContentFooterLink;
      'content.icon': ContentIcon;
      'content.image': ContentImage;
      'content.named-link': ContentNamedLink;
      'content.spec-row': ContentSpecRow;
      'detail.block': DetailBlock;
      'detail.cta': DetailCta;
      'detail.discipline': DetailDiscipline;
      'detail.disciplines': DetailDisciplines;
      'detail.fact': DetailFact;
      'detail.gallery': DetailGallery;
      'detail.hero': DetailHero;
      'detail.outcome': DetailOutcome;
      'detail.photo': DetailPhoto;
      'detail.quote': DetailQuote;
      'detail.related': DetailRelated;
      'detail.related-item': DetailRelatedItem;
      'detail.story': DetailStory;
      'insights.author': InsightsAuthor;
      'insights.chip': InsightsChip;
      'insights.detail': InsightsDetail;
      'insights.featured': InsightsFeatured;
      'insights.filters': InsightsFilters;
      'insights.hero': InsightsHero;
      'insights.subscribe': InsightsSubscribe;
      'legal.cta': LegalCta;
      'legal.help': LegalHelp;
      'legal.meta': LegalMeta;
      'legal.related': LegalRelated;
      'legal.related-cards': LegalRelatedCards;
      'legal.sections': LegalSections;
      'legal.sections-blocks': LegalSectionsBlocks;
      'legal.sections-blocks-contact': LegalSectionsBlocksContact;
      'message.contact-line': MessageContactLine;
      'message.popular': MessagePopular;
      'message.popular-items': MessagePopularItems;
      'projects.cta': ProjectsCta;
      'projects.cta-form': ProjectsCtaForm;
      'projects.cta-form-fields': ProjectsCtaFormFields;
      'projects.filters': ProjectsFilters;
      'projects.hero': ProjectsHero;
      'projects.item': ProjectsItem;
      'projects.spotlight': ProjectsSpotlight;
      'projects.spotlight-facts': ProjectsSpotlightFacts;
      'service.footer': ServiceFooter;
      'service.footer-columns': ServiceFooterColumns;
      'service.footer-image': ServiceFooterImage;
      'shared.brief-field': SharedBriefField;
      'shared.client-logo': SharedClientLogo;
      'shared.faq-item': SharedFaqItem;
      'shared.footer-column': SharedFooterColumn;
      'shared.nav-link': SharedNavLink;
      'shared.project': SharedProject;
      'shared.scope-item': SharedScopeItem;
      'shared.sector': SharedSector;
      'shared.service-card': SharedServiceCard;
      'shared.social-link': SharedSocialLink;
      'shared.stat': SharedStat;
      'shared.testimonial': SharedTestimonial;
      'shared.value-item': SharedValueItem;
      'sub.cta': SubCta;
      'sub.cta-brief': SubCtaBrief;
      'sub.cta-form': SubCtaForm;
      'sub.faq': SubFaq;
      'sub.footer': SubFooter;
      'sub.footer-columns': SubFooterColumns;
      'sub.hero': SubHero;
      'sub.process': SubProcess;
      'sub.process-steps': SubProcessSteps;
      'sub.scope': SubScope;
      'sub.scope-cards': SubScopeCards;
      'sub.scope-tabs': SubScopeTabs;
      'sub.scope-tabs-items': SubScopeTabsItems;
      'sub.services': SubServices;
      'sub.services-items': SubServicesItems;
      'sub.standards': SubStandards;
      'sub.tools': SubTools;
      'sub.tools-items': SubToolsItems;
      'sub.use-cases': SubUseCases;
      'sub.use-cases-featured': SubUseCasesFeatured;
      'sub.use-cases-items': SubUseCasesItems;
      'sub.why': SubWhy;
      'sub.why-items': SubWhyItems;
    }
  }
}
