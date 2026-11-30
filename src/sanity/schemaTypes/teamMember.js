export const teamMemberType = {
  name: 'teamMember',
  title: 'Team Members',
  type: 'document',
  fields: [
    {
      name: 'name',
      title: 'Name',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'role',
      title: 'Role',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'image',
      title: 'Portrait Image',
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
    select: { title: 'name', subtitle: 'role' },
  },
};
