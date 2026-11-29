import { defineConfig } from 'sanity';
import { structureTool } from 'sanity/structure';
import { dataset, projectId } from './src/sanity/env';
import { schemaTypes } from './src/sanity/schemaTypes';

export default defineConfig({
  basePath: '/admin',
  projectId: projectId || 'placeholder-project-id',
  dataset,
  title: '10PIXELS Studio CMS',
  plugins: [structureTool()],
  schema: {
    types: schemaTypes,
  },
});
