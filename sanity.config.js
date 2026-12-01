import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { dataset, projectId } from './src/sanity/env';
import { schemaTypes } from './src/sanity/schemaTypes';

const SINGLETON_ID = 'siteSettings';

export default defineConfig({
  basePath: '/admin',
  projectId: projectId || 'placeholder-project-id',
  dataset,
  title: '10PIXELS Studio CMS',
  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('10PIXELS Content')
          .items([
            S.documentTypeListItem('project').title('Projects (/work)'),
            S.documentTypeListItem('service').title('Services (/services)'),
            S.documentTypeListItem('insight').title('Insights (/insights)'),
            S.documentTypeListItem('faq').title('FAQs (/contact)'),
            S.divider(),
            S.listItem()
              .title('Site Settings (Global & About)')
              .id(SINGLETON_ID)
              .child(
                S.document()
                  .schemaType('siteSettings')
                  .documentId(SINGLETON_ID)
              ),
          ]),
    }),
  ],
  schema: {
    types: schemaTypes,
  },
});
