export const siteSettingsType = {
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Studio Name',
      type: 'string',
      initialValue: '10PIXELS',
    },
    {
      name: 'title',
      title: 'SEO Title',
      type: 'string',
    },
    {
      name: 'description',
      title: 'SEO Description',
      type: 'text',
      rows: 3,
    },
    {
      name: 'email',
      title: 'Studio Contact Email',
      type: 'string',
    },
    {
      name: 'currency',
      title: 'Budget Currency',
      type: 'string',
      initialValue: 'USD',
    },
    {
      name: 'headline',
      title: 'Hero Headline Lines',
      type: 'array',
      of: [{ type: 'string' }],
    },
    {
      name: 'subline',
      title: 'Hero Subline',
      type: 'string',
    },
    {
      name: 'introStatement',
      title: 'Intro Statement',
      type: 'text',
      rows: 3,
    },
    {
      name: 'studioLocation',
      title: 'Studio Stage Location',
      type: 'string',
      initialValue: '10PIXELS Daylight & Blackout Stage',
    },
    {
      name: 'studioHours',
      title: 'Studio Hours',
      type: 'string',
      initialValue: 'Mon – Sat · 09:00 – 19:00',
    },
    {
      name: 'aboutHeadline',
      title: 'About Page Headline',
      type: 'string',
      initialValue: 'Built around light and craft.',
    },
    {
      name: 'aboutYears',
      title: 'Years of Experience',
      type: 'number',
      initialValue: 14,
    },
    {
      name: 'aboutValues',
      title: 'Studio Values',
      type: 'array',
      of: [{ type: 'string' }],
    },
    {
      name: 'aboutBrands',
      title: 'Partner Brands',
      type: 'array',
      of: [{ type: 'string' }],
    },
    {
      name: 'aboutTestimonials',
      title: 'Client Quotes (Words from set)',
      type: 'array',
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
  ],
  preview: {
    prepare() {
      return { title: 'Site Settings' };
    },
  },
};
