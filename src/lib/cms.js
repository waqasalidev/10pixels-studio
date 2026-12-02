import { client } from '@/sanity/lib/client';
import {
  FAQ_QUERY,
  INSIGHTS_QUERY,
  INSIGHT_BY_SLUG_QUERY,
  PROJECTS_QUERY,
  PROJECT_BY_SLUG_QUERY,
  RECOGNITION_QUERY,
  SERVICES_QUERY,
  SITE_SETTINGS_QUERY,
  TEAM_QUERY,
} from '@/sanity/lib/queries';
import {
  FAQ,
  INSIGHTS,
  INTRO,
  PROJECTS,
  RECOGNITION,
  SERVICES,
  SITE,
  TEAM,
} from '@/lib/content';
import { STUDIO_PACK_PROJECTS } from '@/lib/studioPackProjects';

const FETCH_OPTS = { cache: 'no-store' };

async function safeFetch(query, params = {}) {
  if (!client) return null;
  try {
    return await client.fetch(query, params, FETCH_OPTS);
  } catch (err) {
    if (err?.digest === 'DYNAMIC_SERVER_USAGE') throw err;
    console.error('[CMS fetch error]', err);
    return null;
  }
}

export async function getProjects() {
  const data = await safeFetch(PROJECTS_QUERY);
  return data && data.length > 0 ? data : PROJECTS;
}

export async function getProjectBySlug(slug) {
  const data = await safeFetch(PROJECT_BY_SLUG_QUERY, { slug });
  if (data) return data;
  return PROJECTS.find((p) => p.slug === slug) || null;
}

export async function getInsights() {
  const data = await safeFetch(INSIGHTS_QUERY);
  return data && data.length > 0 ? data : INSIGHTS;
}

export async function getInsightBySlug(slug) {
  const data = await safeFetch(INSIGHT_BY_SLUG_QUERY, { slug });
  if (data) return data;
  return INSIGHTS.find((i) => i.slug === slug) || null;
}

export async function getServices() {
  const data = await safeFetch(SERVICES_QUERY);
  return data && data.length > 0 ? data : SERVICES;
}

export async function getRecognition() {
  const data = await safeFetch(RECOGNITION_QUERY);
  return data && data.length > 0 ? data : RECOGNITION;
}

export async function getFaqs() {
  const data = await safeFetch(FAQ_QUERY);
  return data && data.length > 0 ? data : FAQ;
}

export async function getTeam() {
  const data = await safeFetch(TEAM_QUERY);
  return data && data.length > 0 ? data : TEAM;
}

export async function getWorkProjects() {
  const data = await safeFetch(PROJECTS_QUERY);
  if (data && data.length > 0) {
    return data.map((p) => [
      p.slug,
      p.title,
      p.summary || '',
      p.tag || p.services?.[0] || 'Studio',
      p.image || '/assets/work/window-light-portraits.jpg',
      p.gallery || [],
      p.year || '2026',
    ]);
  }
  return STUDIO_PACK_PROJECTS;
}

export async function getWorkProjectBySlug(slug) {
  const data = await safeFetch(PROJECT_BY_SLUG_QUERY, { slug });
  if (data) {
    return [
      data.slug,
      data.title,
      data.summary || '',
      data.tag || data.services?.[0] || 'Studio',
      data.image || '/assets/work/window-light-portraits.jpg',
      data.gallery || [],
      data.year || '2026',
    ];
  }
  return STUDIO_PACK_PROJECTS.find(([s]) => s === slug) || null;
}

export async function getSiteSettings() {
  const data = await safeFetch(SITE_SETTINGS_QUERY);
  const defaults = {
    studioLocation: `${SITE.name} Creative & Production Studio`,
    studioHours: 'Mon – Sat · 09:00 – 19:00',
    aboutHeadline: 'Built for brands, motion and craft.',
    aboutYears: 14,
    aboutValues: [
      'Strategy first',
      'Craft in every pixel',
      'Motion with purpose',
      'Cinema-grade production',
      'Unified visual systems',
      'Fast, clean delivery',
    ],
    aboutBrands: [
      'Atelier Horology',
      'Nordic Form',
      'Velvet Ceramics',
      'Botanical Lab',
      'Sculpted Eyewear',
      'Artisan Roast',
      'Silk & Tailoring',
      'Acoustic Objects',
    ],
    aboutTestimonials: [
      { quote: '“From brand identity to launch reels, every frame felt cohesive.”', author: 'Brand Director' },
      { quote: '“Their motion design and studio production elevated our entire campaign.”', author: 'Head of Marketing' },
      { quote: '“One studio handling strategy, shoots, and edits saved us weeks.”', author: 'Creative Producer' },
    ],
  };

  if (!data) {
    return { site: SITE, intro: INTRO, studio: defaults };
  }

  return {
    site: {
      ...SITE,
      ...(data.name && { name: data.name }),
      ...(data.title && { title: data.title }),
      ...(data.description && { description: data.description }),
      ...(data.email && { email: data.email }),
      ...(data.currency && { currency: data.currency }),
      ...(data.headline?.length && { headline: data.headline }),
      ...(data.subline && { subline: data.subline }),
    },
    intro: {
      ...INTRO,
      ...(data.introStatement && { statement: data.introStatement }),
    },
    studio: {
      studioLocation: data.studioLocation || defaults.studioLocation,
      studioHours: data.studioHours || defaults.studioHours,
      aboutHeadline: data.aboutHeadline || defaults.aboutHeadline,
      aboutYears: data.aboutYears ?? defaults.aboutYears,
      aboutValues: data.aboutValues?.length ? data.aboutValues : defaults.aboutValues,
      aboutBrands: data.aboutBrands?.length ? data.aboutBrands : defaults.aboutBrands,
      aboutTestimonials: data.aboutTestimonials?.length ? data.aboutTestimonials : defaults.aboutTestimonials,
      founderImage: data.founderImage || null,
      founderHeadline: data.founderHeadline || 'Built to unite strategy, design & production.',
      founderBio: data.founderBio || null,
      darkroomPrints: data.darkroomPrints?.filter((p) => p?.image)?.length ? data.darkroomPrints.filter((p) => p?.image) : null,
      aboutGallery: data.aboutGallery?.filter((g) => g?.image)?.length ? data.aboutGallery.filter((g) => g?.image) : null,
    },
  };
}
