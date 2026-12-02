export const faqType = {
  name: 'faq',
  title: 'FAQs',
  type: 'document',
  fields: [
    {
      name: 'q',
      title: 'Question',
      type: 'string',
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'a',
      title: 'Answer',
      type: 'text',
      rows: 4,
      validation: (Rule) => Rule.required(),
    },
    {
      name: 'category',
      title: 'Category (Optional)',
      type: 'string',
      options: {
        list: [
          { title: 'General', value: 'General' },
          { title: 'Branding & Design', value: 'Branding & Design' },
          { title: 'Motion & Film', value: 'Motion & Film' },
          { title: 'Photography & Studio', value: 'Photography & Studio' },
          { title: 'Content & Pricing', value: 'Content & Pricing' },
        ],
      },
    },
    {
      name: 'sortOrder',
      title: 'Display Order',
      type: 'number',
      initialValue: 100,
    },
  ],
  preview: {
    select: { title: 'q', subtitle: 'category' },
  },
};
