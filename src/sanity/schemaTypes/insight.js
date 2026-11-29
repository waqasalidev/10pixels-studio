export const insightType = {
  name: 'insight',
  title: 'Insights / Journal',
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
      title: 'Topic Tag',
      type: 'string',
      description: 'e.g. Light, Process, Product',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'date',
      title: 'Display Date',
      type: 'string',
      description: 'e.g. Oct 2026',
    },
    {
      name: 'read',
      title: 'Read Time',
      type: 'string',
      description: 'e.g. 5 min',
    },
    {
      name: 'excerpt',
      title: 'Excerpt',
      type: 'text',
      rows: 3,
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'body',
      title: 'Paragraphs',
      type: 'array',
      of: [{ type: 'text', rows: 4 }],
      validation: (Rule) => Rule.required().min(1),
    },
    {
      name: 'publishedAt',
      title: 'Published At',
      type: 'datetime',
      initialValue: () => new Date().toISOString(),
    },
  ],
  preview: {
    select: {
      title: 'title',
      subtitle: 'tag',
    },
  },
};
