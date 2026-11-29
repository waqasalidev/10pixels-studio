import createImageUrlBuilder from '@sanity/image-url';
import { dataset, isSanityConfigured, projectId } from '../env';

const builder = isSanityConfigured
  ? createImageUrlBuilder({ projectId, dataset })
  : null;

/**
 * Build an optimized Sanity CDN image URL from an image source object.
 */
export function urlFor(source) {
  if (!builder || !source) return null;
  return builder.image(source);
}
