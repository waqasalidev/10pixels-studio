export const serviceType = {
  name: 'service',
  title: 'Services',
  type: 'document',
  fields: [
    {
      name: 'n',
      title: 'Number',
      type: 'string',
      description: 'e.g. 01, 02, 03, 04, 05, 06',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'title',
      title: 'Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'slug',
      title: 'Slug',
      type: 'slug',
      options: { source: 'title', maxLength: 96 },
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'stage',
      title: 'Stage / Audience',
      type: 'string',
      description: 'e.g. Brands, Motion, Film, Studio, Digital, Content',
    },
    {
      name: 'text',
      title: 'Description',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'deliverables',
      title: 'Deliverables',
      type: 'array',
      of: [{ type: 'string' }],
    },
    {
      name: 'image',
      title: 'Service Image',
      type: 'image',
      options: { hotspot: true },
    },
    {
      name: 'sortOrder',
      title: 'Display Order',
      type: 'number',
      initialValue: 100,
    },
  ],
  preview: {
    select: { title: 'title', subtitle: 'n' },
  },
};
