export const STUDIO_PACK_PROJECTS = [
  ['window-light-portraits', 'Portraits in Window Light', 'Natural window light and silver reflector portrait study crafted on Stage 01.', 'Portrait · Natural Light', '/assets/work/window-light-portraits.jpg'],
  ['studio-fashion-editorial', 'Studio Fashion Editorial', 'Three tailored looks, one seamless backdrop, and controlled key lighting.', 'Fashion · Editorial', '/assets/work/studio-fashion-editorial.jpg'],
  ['chrome-and-glass', 'Chrome & Glass Still Life', 'Precision octabox speculars shaped for reflective horology and glassware.', 'Product · Still Life', '/assets/work/chrome-and-glass.jpg'],
  ['atelier-horology', 'Atelier Horology', 'Macro timepiece campaign lit with dual strip-boxes and dark-field flags.', 'Macro · Product', '/frames/ezgif-frame-015.jpg'],
  ['nordic-form-architecture', 'Nordic Form Interiors', 'Architectural daylight study capturing raw concrete, oak, and shadow.', 'Architecture · Daylight', '/assets/environments/hero-studio-backdrop.jpg'],
  ['monochrome-profiles', 'Monochrome Profiles', 'High-contrast medium-format portrait series printed on archival baryta.', 'Portrait · Monochrome', '/frames/ezgif-frame-040.jpg'],
  ['botanical-fragrance', 'Botanical Fragrance', 'Hard-sunlight and caustic glass reflections for a luxury perfume launch.', 'Still Life · Campaign', '/frames/ezgif-frame-045.jpg'],
  ['autumn-knitwear-lookbook', 'Autumn Knitwear Lookbook', 'Warm tungsten-balanced studio fashion story with tactile fabric detail.', 'Fashion · Lookbook', '/frames/ezgif-frame-080.jpg'],
  ['velvet-ceramics', 'Velvet Ceramics', 'Minimalist tabletop ceramics photographed under soft overhead scrims.', 'Still Life · Craft', '/frames/ezgif-frame-100.jpg'],
  ['kinetic-sportswear', 'Kinetic Sportswear', 'High-speed strobe freeze capturing athletic motion on the blackout stage.', 'Campaign · Motion', '/frames/ezgif-frame-110.jpg'],
  ['artisan-roast-packshots', 'Artisan Roast Packshots', 'Consistent e-commerce and hero campaign imagery for specialty coffee.', 'Product · Packaging', '/frames/ezgif-frame-130.jpg'],
  ['sculpted-eyewear', 'Sculpted Eyewear', 'Sharp rim-lit acetate and titanium frames on textured mineral slabs.', 'Product · Luxury', '/frames/ezgif-frame-165.jpg'],
  ['backstage-cinema-reel', 'Backstage Studio Film', 'Behind-the-lens motion reel documenting a full two-day campaign shoot.', 'Film · Direction', '/frames/ezgif-frame-180.jpg'],
  ['silk-and-tailoring', 'Silk & Tailoring', 'Editorial beauty and suiting campaign lit with large parabolic modifiers.', 'Fashion · Campaign', '/assets/work/studio-fashion-editorial.jpg'],
  ['solar-hardware-study', 'Precision Hardware Study', 'Clean industrial product photography with crisp brushed-metal highlights.', 'Product · Industrial', '/assets/work/chrome-and-glass.jpg'],
  ['evening-couture', 'Evening Couture', 'Dramatic chiaroscuro studio portraits for a seasonal runway capsule.', 'Fashion · Portrait', '/assets/work/window-light-portraits.jpg'],
  ['artisan-leathergoods', 'Artisan Leathergoods', 'Richly textured saddle-stitched leather shot on warm charcoal slate.', 'Still Life · Product', '/frames/ezgif-frame-200.jpg'],
  ['acoustic-industrial', 'Acoustic Objects', 'Minimalist audio hardware framed with soft edge-gradients and dark tones.', 'Product · Tech', '/frames/ezgif-frame-220.jpg'],
  ['raw-denim-archive', 'Raw Denim Archive', 'Lookbook and detail macro series celebrating heavyweight selvedge craft.', 'Fashion · Lookbook', '/frames/ezgif-frame-240.jpg'],
  ['culinary-tabletop', 'Culinary Tabletop', 'Overhead editorial food & beverage still life with directional daylight.', 'Editorial · Still Life', '/frames/ezgif-frame-260.jpg'],
  ['stage-01-night-session', 'Stage 01 Night Session', 'After-hours test frames exploring gelled tungsten and silhouette work.', 'Experimental · Light', '/assets/environments/hero-studio-backdrop.jpg'],
];

export const studioPackGrad = (i) =>
  `linear-gradient(135deg,hsl(${(i * 23 + 28) % 55 + 18} 34% 22%),hsl(${(i * 19 + 210) % 40 + 210} 18% 7%))`;
