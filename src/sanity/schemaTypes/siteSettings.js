export const siteSettingsType = {
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  groups: [
    { name: 'general', title: 'General & SEO', default: true },
    { name: 'homepage', title: 'Homepage' },
    { name: 'about', title: 'About Page' },
    { name: 'contact', title: 'Contact & Stage' },
  ],
  fields: [
    {
      name: 'name',
      title: 'Studio Name',
      type: 'string',
      initialValue: '10PIXELS',
      group: 'general',
    },
    {
      name: 'title',
      title: 'SEO Title',
      type: 'string',
      group: 'general',
    },
    {
      name: 'description',
      title: 'SEO Description',
      type: 'text',
      rows: 3,
      group: 'general',
    },
    {
      name: 'email',
      title: 'Studio Contact Email',
      type: 'string',
      initialValue: 'info@10pixels.studio',
      group: 'general',
    },
    {
      name: 'currency',
      title: 'Budget Currency',
      type: 'string',
      initialValue: 'USD',
      group: 'general',
    },
    {
      name: 'headline',
      title: 'Hero Headline Lines',
      type: 'array',
      of: [{ type: 'string' }],
      group: 'homepage',
    },
    {
      name: 'subline',
      title: 'Hero Subline',
      type: 'string',
      group: 'homepage',
    },
    {
      name: 'introStatement',
      title: 'Intro Statement',
      type: 'text',
      rows: 3,
      group: 'homepage',
    },
    {
      name: 'aboutHeadline',
      title: 'About Page Headline',
      type: 'string',
      initialValue: 'Built around light and craft.',
      group: 'about',
    },
    {
      name: 'aboutYears',
      title: 'Years of Experience',
      type: 'number',
      initialValue: 14,
      group: 'about',
    },
    {
      name: 'aboutValues',
      title: 'Studio Values',
      type: 'array',
      of: [{ type: 'string' }],
      group: 'about',
    },
    {
      name: 'aboutBrands',
      title: 'Partner Brands',
      type: 'array',
      of: [{ type: 'string' }],
      group: 'about',
    },
    {
      name: 'aboutTestimonials',
      title: 'Client Quotes (Words from set)',
      type: 'array',
      group: 'about',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'quote', title: 'Quote', type: 'text', rows: 2 },
            { name: 'author', title: 'Author / Role', type: 'string' },
          ],
        },
      ],
    },
    {
      name: 'darkroomPrints',
      title: 'Darkroom Proof Table Prints',
      type: 'array',
      group: 'about',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', title: 'Print Title', type: 'string' },
            { name: 'image', title: 'Image', type: 'image', options: { hotspot: true } },
          ],
        },
      ],
    },
    {
      name: 'aboutGallery',
      title: 'Behind the Lens Contact Sheet',
      type: 'array',
      group: 'about',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', title: 'Frame Caption', type: 'string' },
            { name: 'image', title: 'Image', type: 'image', options: { hotspot: true } },
          ],
        },
      ],
    },
    {
      name: 'studioLocation',
      title: 'Studio Stage Location',
      type: 'string',
      initialValue: '10PIXELS Daylight & Blackout Stage',
      group: 'contact',
    },
    {
      name: 'studioHours',
      title: 'Studio Hours',
      type: 'string',
      initialValue: 'Mon – Sat · 09:00 – 19:00',
      group: 'contact',
    },
  ],
  preview: {
    prepare() {
      return { title: 'Site Settings' };
    },
  },
};
