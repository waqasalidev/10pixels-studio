/**
 * 10PIXELS — photography studio. All site content.
 * Anything marked PLACEHOLDER is a stand-in: replace it with real clients, awards,
 * numbers, people and contact details before launch. Nothing here is a real claim.
 */
export const SITE = {
  name: '10PIXELS',
  title: '10PIXELS — Photography Studio',
  description:
    'A photography studio built around light. Portrait, fashion, product and campaign photography, plus studio hire.',
  email: 'hello@10pixels.studio', // PLACEHOLDER
  currency: 'USD', // PLACEHOLDER: used for the budget ranges on the enquiry form
  headline: ['Images', 'that move', 'people.'],
  subline: 'A photography studio where light is the first thing we build.',
  endCaption: 'Step inside the studio',
  ticker: ['Portrait', 'Fashion & editorial', 'Product & still life', 'Campaigns', 'Studio hire'],
};

export const INTRO = {
  statement:
    'We are a photography studio built around light. Portraits, products and campaigns, shot on a stage we control and finished with the care you would give a print.',
  // PLACEHOLDER stats: these describe this build. Swap for real studio numbers.
  stats: [
    { value: 360, suffix: '°', label: 'Studio panorama' },
    { value: 7, suffix: '', label: 'Lights, props and set pieces' },
    { value: 4, suffix: 'K', label: 'HDR lighting reference' },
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
    slug: 'portrait-and-fashion', n: '01', stage: 'People', title: 'Portrait & fashion',
    text: 'Headshots, personal brands, lookbooks and editorials, lit for the person and not for the template.',
    deliverables: ['Pre-shoot call and mood board', 'Studio or on-location shoot', 'Selects gallery after the shoot', 'Retouched finals, web and print ready']
  },
  {
    slug: 'product-and-still-life', n: '02', stage: 'Products', title: 'Product & still life',
    text: 'Clean catalogue shots and expressive hero images, from a single bottle to a whole range.',
    deliverables: ['Shot list and styling plan', 'Packshots on white or colour', 'Hero and lifestyle set-ups', 'Retouching and colour matching']
  },
  {
    slug: 'campaigns-and-events', n: '03', stage: 'Brands', title: 'Campaigns & events',
    text: 'Campaign imagery, launch days and events, covered by a small crew that moves fast and stays calm.',
    deliverables: ['Creative brief and schedule', 'Photography and optional film crew', 'Same-day previews for social', 'Full edited set and usage-ready cuts']
  },
  {
    slug: 'studio-hire', n: '04', stage: 'Brands', title: 'Studio hire',
    text: 'Book the space by the hour or by the day, with lights, backdrops and a technician on call.',
    deliverables: ['Cyclorama and set pieces', 'Strobes, modifiers and stands', 'Tethered shooting station', 'Optional assistant or producer']
  },
];

export const PROCESS = [
  {
    n: '01', title: 'Brief', text: 'We talk through the idea, the audience and where the images will live.',
    detail: 'A short call and a shared mood board. By the end we agree what a great result looks like.'
  },
  {
    n: '02', title: 'Plan', text: 'Lighting plan, shot list, casting, styling and a clear schedule.',
    detail: 'Every set-up is sketched before the day, so shoot time goes into making images, not deciding them.'
  },
  {
    n: '03', title: 'Shoot', text: 'A calm set, tethered to a screen, with you in the room if you like.',
    detail: 'We review frames live, adjust the light together and keep moving until the brief is covered.'
  },
  {
    n: '04', title: 'Deliver', text: 'Selects, retouching and files, ready for web, print and social.',
    detail: 'You choose the selects, we finish them by hand and send organised, correctly sized files.'
  },
];

// PLACEHOLDER terms: confirm turnaround times and inclusions before publishing.
export const FAQ = [
  { q: 'How soon can we shoot?', a: 'Portrait and product sessions can often be booked within one to two weeks. Larger campaigns need a little more planning time.' },
  { q: 'What is included in a session?', a: 'The studio, lighting, a photographer, tethered review and a selects gallery. Retouching, styling and assistants are added per project.' },
  { q: 'Can we hire the studio without a photographer?', a: 'Yes. Studio hire includes lights, backdrops and a technician on call. Bring your own crew.' },
  { q: 'How do we start?', a: 'Book a call or send the enquiry form. We reply with a short proposal and available dates.' },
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

export const SHOOT_TYPES = ['Portrait', 'Fashion & editorial', 'Product & still life', 'Campaign or event', 'Studio hire', 'Something else'];
export const BUDGETS = ['Under 500', '500 to 1,500', '1,500 to 5,000', '5,000+', 'Not sure yet'];

export const MENU = [
  { label: 'Home', href: '/' },
  { label: 'Work', href: '/projects' },
  { label: 'Services', href: '/services' },
  { label: 'Recognition', href: '/recognition' },
  { label: 'About', href: '/studio' },
  { label: 'Insights', href: '/insights' },
  { label: 'Contact', href: '/contact' },
];
