export const recognitionType = {
  name: 'recognition',
  title: 'Recognition & Awards',
  type: 'document',
  fields: [
    {
      name: 'year',
      title: 'Year',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'title',
      title: 'Award / Feature Title',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'project',
      title: 'Project Name',
      type: 'string',
    },
    {
      name: 'category',
      title: 'Category',
      type: 'string',
    },
  ],
  preview: {
    select: { title: 'title', subtitle: 'year' },
  },
};
