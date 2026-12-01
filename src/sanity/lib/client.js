import { createClient } from 'next-sanity';
import { apiVersion, dataset, isSanityConfigured, projectId } from '../env';

/**
 * Public read-only Sanity client.
 * Returns null when NEXT_PUBLIC_SANITY_PROJECT_ID is not yet configured.
 */
export const client = isSanityConfigured
  ? createClient({
      projectId,
      dataset,
      apiVersion,
      useCdn: false,
    })
  : null;
