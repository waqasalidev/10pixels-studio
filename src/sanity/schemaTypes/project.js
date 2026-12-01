export const projectType = {
  name: 'project',
  title: 'Projects',
  type: 'document',
  fields: [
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
      name: 'tag',
      title: 'Primary Category Tag',
      type: 'string',
      description: 'e.g. Branding, Motion, Film, Photography, Digital, Content',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'tags',
      title: 'Tags',
      type: 'array',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    },
    {
      name: 'year',
      title: 'Year',
      type: 'string',
      initialValue: () => String(new Date().getFullYear()),
    },
    {
      name: 'coverImage',
      title: 'Cover Image',
      type: 'image',
      options: { hotspot: true },
      fields: [
        {
          name: 'alt',
          title: 'Alt Text',
          type: 'string',
        },
      ],
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'pos',
      title: 'Image Focal Position (CSS)',
      type: 'string',
      initialValue: '50% 50%',
      description: 'CSS object-position value, e.g. 50% 25%',
    },
    {
      name: 'contain',
      title: 'Contain Image (No Crop)',
      type: 'boolean',
      initialValue: false,
    },
    {
      name: 'role',
      title: 'Studio Role',
      type: 'string',
      description: 'e.g. Brand strategy, motion design, production',
    },
    {
      name: 'services',
      title: 'Services',
      type: 'array',
      of: [{ type: 'string' }],
      options: {
        list: [
          { title: 'Brand Identity & Strategy', value: 'Brand Identity & Strategy' },
          { title: 'Motion Design & Animation', value: 'Motion Design & Animation' },
          { title: 'Film & Video Production', value: 'Film & Video Production' },
          { title: 'Photography & Studio Production', value: 'Photography & Studio Production' },
          { title: 'Digital & Graphic Design', value: 'Digital & Graphic Design' },
          { title: 'Content Creation & Editing', value: 'Content Creation & Editing' },
        ],
      },
    },
    {
      name: 'summary',
      title: 'Summary',
      type: 'text',
      rows: 3,
    },
    {
      name: 'gallery',
      title: 'Gallery Images',
      type: 'array',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [{ name: 'alt', title: 'Alt Text', type: 'string' }],
        },
      ],
    },
    {
      name: 'sortOrder',
      title: 'Display Order',
      type: 'number',
      initialValue: 100,
    },
  ],
  orderings: [
    {
      title: 'Display Order',
      name: 'sortOrderAsc',
      by: [{ field: 'sortOrder', direction: 'asc' }],
    },
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'tag',
      media: 'coverImage',
    },
  },
};
