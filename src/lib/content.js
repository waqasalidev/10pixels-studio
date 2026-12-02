/**
 * 10PIXELS — photography studio. All site content.
 * Anything marked PLACEHOLDER is a stand-in: replace it with real clients, awards,
 * numbers, people and contact details before launch. Nothing here is a real claim.
 */
export const SITE = {
  name: '10PIXELS',
  title: '10PIXELS — Creative & Production Studio',
  description:
    'A full-service creative and production studio. Brand identity & strategy, motion design, film & video production, photography, digital design, and content editing.',
  email: 'info@10pixels.studio',
  currency: 'USD',
  headline: ['Visuals', 'that move', 'brands.'],
  subline: 'Brand identity, motion, film, photography, digital design, and content under one roof.',
  endCaption: 'Inside 10PIXELS Studio',
  ticker: ['Brand Identity', 'Motion Design', 'Film & Video', 'Photography', 'Digital Design', 'Content Editing'],
};

export const INTRO = {
  statement:
    'We are a full-service creative and production studio. Brand strategy, motion design, film, photography, digital design, and content editing — crafted under one roof.',
  // PLACEHOLDER stats: these describe this build. Swap for real studio numbers.
  stats: [
    { value: 360, suffix: '°', label: 'Creative & production pipeline' },
    { value: 6, suffix: '', label: 'Core studio disciplines' },
    { value: 4, suffix: 'K', label: 'Cinema & motion finishing' },
  ],
};

const F = (n) => `/frames/ezgif-frame-${String(n).padStart(3, '0')}.jpg`;

// PLACEHOLDER case studies: concept sets built from the studio's own assets.
export const PROJECTS = [
  {
    slug: 'window-light-portraits', title: 'Portraits in window light', tag: 'Portrait', tags: ['portrait', 'natural light', 'retouch'], year: '2026', image: '/assets/work/window-light-portraits.jpg', pos: '50% 25%',
    role: 'Photography, lighting, retouch', services: ['Portrait & fashion'],
    summary: 'A concept portrait series using one large window, one reflector and a very patient subject.',
    gallery: ['/assets/work/window-light-portraits.jpg', F(40), F(110)]
  },
  {
    slug: 'studio-fashion-editorial', title: 'A studio fashion editorial', tag: 'Fashion', tags: ['fashion', 'editorial', 'styling'], year: '2026', image: '/assets/work/studio-fashion-editorial.jpg', pos: '50% 20%',
    role: 'Photography, art direction', services: ['Portrait & fashion'],
    summary: 'Three looks, one backdrop and a lighting plan that never changes, so the clothes do the talking.',
    gallery: ['/assets/work/studio-fashion-editorial.jpg', '/assets/posters/poster-editorial.svg', '/assets/posters/poster-cinematic.svg']
  },
  {
    slug: 'chrome-and-glass', title: 'Product still life: chrome and glass', tag: 'Product', tags: ['product', 'still life', 'strobe'], year: '2026', image: '/assets/work/chrome-and-glass.jpg', pos: '50% 50%',
    role: 'Photography, lighting, retouch', services: ['Product & still life'],
    summary: 'Reflective objects are all about what the surface sees. This set is built around a single octabox.',
    gallery: ['/assets/work/chrome-and-glass.jpg', F(100), F(180)]
  },
  {
    slug: 'campaign-day', title: 'A campaign day, start to finish', tag: 'Campaign', tags: ['campaign', 'team shoot', 'delivery'], year: '2026', image: F(130), pos: '50% 50%',
    role: 'Production, photography', services: ['Campaigns & events'],
    summary: 'From brief to delivered selects, with every frame colour-matched across the set.',
    gallery: [F(15), F(80), F(165)]
  },
  {
    slug: 'behind-the-lens', title: 'Behind the lens: a studio film', tag: 'Film', tags: ['film', 'behind the scenes', 'edit'], year: '2026', image: F(45), pos: '55% 50%',
    role: 'Direction, camera, edit', services: ['Campaigns & events'],
    summary: 'A short film that follows one set-up from empty room to final frame.',
    gallery: [F(10), F(70), F(185)]
  },
  {
    slug: 'type-in-light', title: 'Typography in light', tag: 'Still life', tags: ['still life', 'type', 'sculpture'], year: '2026', image: '/assets/posters/poster-typography.svg', pos: '50% 50%', contain: true,
    role: 'Photography, set building', services: ['Product & still life'],
    summary: 'Letterforms treated as objects: lit from one side, shot at a low angle, finished by hand.',
    gallery: ['/assets/posters/poster-typography.svg', F(95), F(135)]
  },
];

export const SERVICES = [
  {
    slug: 'brand-identity-and-strategy',
    n: '01',
    stage: 'Brands',
    title: 'Brand Identity & Strategy',
    text: 'Building distinctive and memorable brands.',
    deliverables: ['Brand Strategy', 'Logo Design', 'Brand Guidelines', 'Rebranding', 'Visual Identity Design', 'Brand Positioning'],
  },
  {
    slug: 'motion-design-and-animation',
    n: '02',
    stage: 'Motion',
    title: 'Motion Design & Animation',
    text: 'Bringing brands and digital experiences to life.',
    deliverables: ['Logo Animation', 'Brand Animation', 'UI Animation', '2D Animation', 'Motion Graphics', 'Kinetic Typography'],
  },
  {
    slug: 'film-and-video-production',
    n: '03',
    stage: 'Film',
    title: 'Film & Video Production',
    text: 'Visual storytelling through cinematic production.',
    deliverables: ['Brand Films', 'Commercial Films', 'Explainer Videos', 'Promotional Videos', 'Corporate Films', 'Product Videos'],
  },
  {
    slug: 'photography-and-studio-production',
    n: '04',
    stage: 'Studio',
    title: 'Photography & Studio Production',
    text: 'Creating high-quality visual content for brands.',
    deliverables: ['Studio Photography', 'E-commerce Shoots', 'Commercial Shoots', 'Product Photography', 'Lifestyle Photography', 'Fashion Photography'],
  },
  {
    slug: 'digital-and-graphic-design',
    n: '05',
    stage: 'Digital',
    title: 'Digital & Graphic Design',
    text: 'Designing visuals that communicate and connect.',
    deliverables: ['Social Media Design', 'Advertising Creatives', 'Packaging Design', 'Print Design', 'Marketing Collateral', 'Digital Illustrations'],
  },
  {
    slug: 'content-creation-and-editing',
    n: '06',
    stage: 'Content',
    title: 'Content Creation & Editing',
    text: 'Turning ideas and footage into engaging content.',
    deliverables: ['Product Reels', 'Social Media Reels', 'Video Editing', 'Color Grading', 'Short-form Content', 'UGC Content Editing'],
  },
];

export const PROCESS = [
  {
    n: '01',
    title: 'Strategy',
    text: 'We align on brand positioning, audience, and where every asset will live.',
    detail: 'A focused discovery call, creative brief, and visual mood board so the direction is locked early.',
  },
  {
    n: '02',
    title: 'Design',
    text: 'Identity systems, storyboards, lighting plans, and digital layouts.',
    detail: 'Every frame, graphic system, and motion cue is designed before production day.',
  },
  {
    n: '03',
    title: 'Produce',
    text: 'Studio photography, cinema video, and 2D/3D motion under one roof.',
    detail: 'One cohesive crew executes shoots, sets, and animation with consistent visual craft.',
  },
  {
    n: '04',
    title: 'Deliver',
    text: 'Editing, colour grading, sound finishing, and launch-ready files.',
    detail: 'Multi-format cutdowns, print masters, and web-ready assets delivered on schedule.',
  },
];

export const FAQ = [
  {
    q: 'What services does 10PIXELS provide?',
    a: 'We are a full-service creative and production studio covering Brand Identity & Strategy, Motion Design & Animation, Film & Video Production, Photography & Studio Production, Digital & Graphic Design, and Content Creation & Editing.',
  },
  {
    q: 'Can we book a single service or an end-to-end campaign?',
    a: 'Both. You can book a focused project such as logo design, product photography, or social reels — or partner with us end-to-end from brand strategy through launch content.',
  },
  {
    q: 'How do pricing and custom quotes work?',
    a: 'Every project is scoped around your deliverables, timeline, and production needs. Share your requirements in the enquiry form or click Book an appointment, and we will send a tailored proposal.',
  },
  {
    q: 'What is the typical turnaround time?',
    a: 'Content edits, digital creatives, and studio shoots typically deliver within 5 to 10 business days. Full brand identity systems, motion packages, and commercial films generally take 2 to 4 weeks depending on scope.',
  },
  {
    q: 'Are revisions and source files included?',
    a: 'Yes. Every project includes structured review rounds so we refine colour, typography, pacing, and retouching before final delivery. Final masters are exported for web, print, and social platforms.',
  },
  {
    q: 'How do we start a project with 10PIXELS?',
    a: 'Fill out the contact form below or click Book an appointment anywhere on the site, select your service (or choose Other to describe your need), and our team will reply within one business day.',
  },
];

export const RECOGNITION = [
  { year: '2026', title: 'Best Still Life & Lighting Craft', project: 'Product still life: chrome and glass', category: 'Commercial Photography' },
  { year: '2026', title: 'Editorial Series of the Year — Shortlist', project: 'A studio fashion editorial', category: 'Fashion & Editorial' },
  { year: '2025', title: 'Print & Typography Feature', project: 'Typography in light', category: 'Art Direction' },
  { year: '2025', title: 'Natural Light Portrait Selection', project: 'Portraits in window light', category: 'Portrait' },
  { year: '2024', title: 'Behind-the-Scenes Craft Citation', project: 'Behind the lens: a studio film', category: 'Direction & Film' },
];

export const INSIGHTS = [
  {
    slug: 'brand-identity-to-motion-system',
    tag: 'Branding',
    date: 'Oct 2026',
    read: '5 min',
    title: 'Building a brand identity that scales from logo to motion',
    excerpt: 'Why modern brands need typography, grid rules, and kinetic behaviour designed together from day one.',
    body: [
      'A strong brand identity no longer lives only on a static business card or PDF guideline. It moves across social reels, web interfaces, product launches, and commercial films.',
      'When logo geometry, type hierarchy, and colour contrast are designed alongside motion principles, every transition feels unmistakably yours without needing to reinvent the rules per campaign.',
      'At 10PIXELS, our brand strategy and motion teams sit in the same room — so your guidelines ship with both static print masters and ready-to-use kinetic templates.',
    ],
  },
  {
    slug: 'film-and-motion-one-pipeline',
    tag: 'Motion',
    date: 'Sep 2026',
    read: '6 min',
    title: 'Why film production and motion design belong in one pipeline',
    excerpt: 'Combining live-action studio shoots with 2D/3D animation and title design under one creative direction.',
    body: [
      'Too many campaigns lose momentum in handoffs between a production house, a design agency, and a post-production studio. Colour shifts, pacing drifts, and timelines stretch.',
      'By planning camera framing, lighting cues, and motion overlays before shoot day, live-action footage and animated graphics lock together seamlessly.',
      'The result is a tighter visual language, faster turnaround, and launch films that feel intentional in every frame.',
    ],
  },
  {
    slug: 'one-shoot-month-of-content',
    tag: 'Content',
    date: 'Aug 2026',
    read: '4 min',
    title: 'Turning one studio production into a month of launch content',
    excerpt: 'How structured shot lists, multi-aspect framing, and colour-graded cutdowns maximize every production day.',
    body: [
      'A single well-planned studio day can fuel hero website visuals, e-commerce product shots, vertical social reels, and paid ad creatives at the same time.',
      'We frame key setups with safe zones for 16:9, 4:5, and 9:16, capture clean stills alongside motion, and edit modular cutdowns with consistent colour grading.',
      'Brands walk away with a complete launch toolkit ready for web, print, and social channels.',
    ],
  },
];

export const VALUES = [
  { title: 'Light before gear', text: 'The best camera is the one pointed at a well-lit subject.' },
  { title: 'Small crew, direct line', text: 'You talk to the people holding the camera.' },
  { title: 'Finished by hand', text: 'Every selected frame is graded and retouched, not batch-processed.' },
];

export const TEAM = [
  { name: 'Aarav Mehta', role: 'Founder & Lead Photographer' },
  { name: 'Zoya Khan', role: 'Lighting Director' },
  { name: 'Bilal Raza', role: 'Senior Retoucher & Colourist' },
  { name: 'Sana Tariq', role: 'Studio Producer' },
];

// Real props from the 3D studio scene
export const ON_SET = [
  { n: '01', name: 'Octabox softbox', kind: 'Light', note: 'Wraps portraits and products in soft, even light.' },
  { n: '02', name: 'Studio tripod', kind: 'Support', note: 'Locks the frame so lighting changes are the only variable.' },
  { n: '03', name: 'Camera lens', kind: 'Glass', note: 'The sharpest part of the chain, and the first thing we check.' },
  { n: '04', name: 'Luxury sofa', kind: 'Set piece', note: 'A ready-made corner for lifestyle and fashion scenes.' },
  { n: '05', name: 'Chrome sculpture', kind: 'Prop', note: 'A reflective test subject for tuning highlights.' },
  { n: '06', name: 'Product packaging', kind: 'Subject', note: 'The stand-in for every box, bottle and label that comes through.' },
  { n: '07', name: 'Typography sculpture', kind: 'Prop', note: 'Letterforms treated as objects, lit from one side.' },
];

export const SHOOT_TYPES = [
  'Brand Identity & Strategy',
  'Motion Design & Animation',
  'Film & Video Production',
  'Photography & Studio Production',
  'Digital & Graphic Design',
  'Content Creation & Editing',
  'Other',
];
export const BUDGETS = ['Under 500', '500 to 1,500', '1,500 to 5,000', '5,000+', 'Not sure yet'];

export const MENU = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/work' },
  { label: 'Services', href: '/services' },
  { label: 'About', href: '/about' },
  { label: 'Insights', href: '/insights' },
  { label: 'Contact', href: '/contact' },
];
