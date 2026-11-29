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
  ],
  preview: {
    prepare() {
      return { title: 'Site Settings' };
    },
  },
};
