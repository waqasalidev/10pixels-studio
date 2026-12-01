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
  { q: 'What services does 10PIXELS provide?', a: 'We cover Brand Identity & Strategy, Motion Design & Animation, Film & Video Production, Photography & Studio Production, Digital & Graphic Design, and Content Creation & Editing.' },
  { q: 'Can we book a single service or a full campaign?', a: 'Both. You can book a standalone project like logo design or product photography, or partner with us end-to-end from brand strategy through launch content.' },
  { q: 'How soon can we start a project?', a: 'Design, motion, and studio sessions typically kick off within one week. Larger brand and commercial film productions are scheduled around your launch timeline.' },
  { q: 'How do we get started?', a: 'Use the enquiry form or click Book an appointment. We will review your brief and reply with next steps and timelines.' },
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
    slug: 'one-softbox-four-looks',
    tag: 'Light',
    date: 'Oct 2026',
    read: '5 min',
    title: 'One softbox, four looks: a lighting walkthrough',
    excerpt: 'How changing angle, feathering and negative fill transforms a single octabox from soft editorial wrap to high-contrast sculpture.',
    body: [
      'Most lighting problems on set do not come from having too few lights — they come from turning on too many before the first one is doing its job.',
      'Start with a single 120cm octabox on a boom. Placed forty-five degrees off-axis and feathered slightly past the subject, it gives a natural, wrapping falloff that flatters skin without flattening shape.',
      'Bring a black V-flat in close on the shadow side and the exact same modifier turns graphic and sculptural. Move the octabox overhead and tilt it down for product work, and specular highlights along glass or brushed metal immediately sharpen.',
      'Before adding a rim or a fill, move the key light one foot closer, one foot higher, or ten degrees around the subject. Nine times out of ten, the second light you thought you needed is just a better position for the first one.',
    ],
  },
  {
    slug: 'how-we-plan-a-shoot-day',
    tag: 'Process',
    date: 'Sep 2026',
    read: '7 min',
    title: 'How we plan a shoot day so it runs on time',
    excerpt: 'Pre-lighting, tethered selects and grouping set-ups by modifier so shoot hours go into making frames, not moving stands.',
    body: [
      'A calm set is built three days before anyone walks through the studio door. Every frame on the shot list is grouped not by page order, but by lighting geometry.',
      'If three looks share the same key position and only swap a backdrop or prop, we shoot them back-to-back. That single habit saves ninety minutes of stand-moving on an eight-hour day.',
      'We pre-light the first set-up the afternoon before, test tether colour profiles, and print a visual call sheet with reference crops next to each frame number.',
      'When the client arrives, coffee is hot, the first frame is already on the monitor, and the crew spends its energy on expression, styling and micro-adjustments.',
    ],
  },
  {
    slug: 'shooting-chrome-without-yourself',
    tag: 'Product',
    date: 'Aug 2026',
    read: '4 min',
    title: 'Shooting chrome without photographing yourself',
    excerpt: 'Reflective objects do not show light — they show whatever is in front of them. Here is how we control the room around glass and steel.',
    body: [
      'A matte ceramic bottle shows the quality of your light. A chrome cap or glass dropper shows the entire room: the tripod, the ceiling rafters and the photographer standing behind the lens.',
      'The trick is to build the reflection first. Surround the product with large diffusion scrims and black flags so every curve of the metal sees either a clean gradient or intentional dark edge.',
      'Place the camera behind a small cutout in a black foam-core board, use a longer focal length (85mm to 120mm) to narrow the field of reflection, and shoot tethered so even a stray cable reflection is caught immediately.',
      'Once the surface reads like a continuous studio gradient, no heavy retouching is needed — the reflection is already real.',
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
