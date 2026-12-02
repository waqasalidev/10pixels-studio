export const PROJECTS_QUERY = `*[_type == "project"] | order(sortOrder asc, _createdAt desc) {
  "slug": slug.current,
  title,
  tag,
  tags,
  year,
  "image": coverImage.asset->url,
  pos,
  contain,
  role,
  services,
  summary,
  "gallery": gallery[].asset->url
}`;

export const PROJECT_BY_SLUG_QUERY = `*[_type == "project" && slug.current == $slug][0] {
  "slug": slug.current,
  title,
  tag,
  tags,
  year,
  "image": coverImage.asset->url,
  pos,
  contain,
  role,
  services,
  summary,
  "gallery": gallery[].asset->url
}`;

export const INSIGHTS_QUERY = `*[_type == "insight"] | order(publishedAt desc, _createdAt desc) {
  "slug": slug.current,
  tag,
  date,
  read,
  title,
  excerpt,
  "image": coverImage.asset->url,
  body[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  }
}`;

export const INSIGHT_BY_SLUG_QUERY = `*[_type == "insight" && slug.current == $slug][0] {
  "slug": slug.current,
  tag,
  date,
  read,
  title,
  excerpt,
  "image": coverImage.asset->url,
  body[]{
    ...,
    _type == "image" => {
      ...,
      "url": asset->url
    }
  }
}`;

export const SERVICES_QUERY = `*[_type == "service"] | order(sortOrder asc, n asc) {
  "slug": slug.current,
  n,
  stage,
  title,
  text,
  deliverables,
  "image": image.asset->url
}`;

export const RECOGNITION_QUERY = `*[_type == "recognition"] | order(year desc, _createdAt desc) {
  year,
  title,
  project,
  category
}`;

export const FAQ_QUERY = `*[_type == "faq"] | order(sortOrder asc) {
  q,
  a,
  category
}`;

export const TEAM_QUERY = `*[_type == "teamMember"] | order(sortOrder asc) {
  name,
  role,
  "image": image.asset->url
}`;

export const SITE_SETTINGS_QUERY = `*[_type == "siteSettings"][0] {
  name,
  title,
  description,
  email,
  currency,
  headline,
  subline,
  introStatement,
  studioLocation,
  studioHours,
  aboutHeadline,
  aboutYears,
  aboutValues,
  aboutBrands,
  aboutTestimonials,
  "founderImage": founderImage.asset->url,
  founderHeadline,
  founderBio,
  darkroomPrints[]{
    title,
    "image": image.asset->url
  },
  aboutGallery[]{
    label,
    "image": image.asset->url
  }
}`;
