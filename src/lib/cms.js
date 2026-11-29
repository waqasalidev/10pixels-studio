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

const FETCH_OPTS = { next: { tags: ['cms'], revalidate: 3600 } };

async function safeFetch(query, params = {}) {
  if (!client) return null;
  try {
    return await client.fetch(query, params, FETCH_OPTS);
  } catch (err) {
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

export async function getSiteSettings() {
  const data = await safeFetch(SITE_SETTINGS_QUERY);
  if (!data) return { site: SITE, intro: INTRO };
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
  };
}
