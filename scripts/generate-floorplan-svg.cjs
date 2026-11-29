const fs = require('fs');
const path = require('path');

// Generate top-down architectural floor plan SVG
const svg = `<svg xmlns="http://www.w3.org/2000/svg" viewBox="-500 -500 1000 1000" width="1000" height="1000" style="background:#0d0c0b; font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;">
  <defs>
    <!-- Grid Pattern -->
    <pattern id="grid" width="50" height="50" patternUnits="userSpaceOnUse">
      <path d="M 50 0 L 0 0 0 50" fill="none" stroke="rgba(255,255,255,0.05)" stroke-width="1"/>
    </pattern>
    <marker id="arrow-cam" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 Z" fill="#d4a373"/>
    </marker>
    <marker id="arrow-octa" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 Z" fill="#faedcd"/>
    </marker>
    <marker id="arrow-sofa" markerWidth="8" markerHeight="8" refX="6" refY="4" orient="auto">
      <path d="M 0 0 L 8 4 L 0 8 Z" fill="#90a4ae"/>
    </marker>
  </defs>

  <!-- Coordinate Grid (1 unit = 100px = 1 meter) -->
  <rect x="-500" y="-500" width="1000" height="1000" fill="url(#grid)" />

  <!-- Studio Coordinate Axes -->
  <line x1="-480" y1="0" x2="480" y2="0" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="4 4" />
  <line x1="0" y1="-480" x2="0" y2="480" stroke="rgba(255,255,255,0.12)" stroke-width="1" stroke-dasharray="4 4" />
  <text x="460" y="-10" fill="rgba(255,255,255,0.3)" font-size="11">+X (Right)</text>
  <text x="-480" y="-10" fill="rgba(255,255,255,0.3)" font-size="11">-X (Left)</text>
  <text x="10" y="-460" fill="rgba(255,255,255,0.3)" font-size="11">-Z (Rear / Curtains)</text>
  <text x="10" y="470" fill="rgba(255,255,255,0.3)" font-size="11">+Z (Front / Camera)</text>

  <!-- EXR Horizon Boundary Guide -->
  <ellipse cx="0" cy="-390" rx="420" ry="60" fill="none" stroke="#d4a373" stroke-width="1.5" stroke-dasharray="6 4" opacity="0.4" />
  <text x="0" y="-410" text-anchor="middle" fill="#d4a373" font-size="12" letter-spacing="2">CHRISTMAS STUDIO EXR HORIZON (CURTAINS &amp; WALLS)</text>

  <!-- ==================== ZONE C: LOUNGE AREA ==================== -->
  <g id="zone-c">
    <!-- Zone Boundary -->
    <rect x="-420" y="-280" width="220" height="200" rx="8" fill="rgba(255,255,255,0.02)" stroke="rgba(144,164,174,0.3)" stroke-width="1" stroke-dasharray="3 3"/>
    <text x="-410" y="-260" fill="#90a4ae" font-size="11" font-weight="600" letter-spacing="1">ZONE C: CLIENT LOUNGE</text>
    
    <!-- Luxury Sofa (Scale 2.47m wide x 1.0m deep, Pos: -3.1m, -1.8m, Rot: +75°) -->
    <g transform="translate(-310, -180) rotate(75)">
      <!-- Backrest -->
      <rect x="-120" y="25" width="240" height="25" rx="6" fill="#1c252c" stroke="#455a64" stroke-width="1.5" />
      <!-- Seat Cushion -->
      <rect x="-115" y="-35" width="230" height="60" rx="6" fill="#263238" stroke="#607d8b" stroke-width="1.5" />
      <!-- Left/Right Armrests -->
      <rect x="-130" y="-35" width="20" height="85" rx="4" fill="#1c252c" />
      <rect x="110" y="-35" width="20" height="85" rx="4" fill="#1c252c" />
      <!-- Forward Vector Arrow (Seating faces into studio towards +X) -->
      <line x1="0" y1="0" x2="0" y2="-75" stroke="#90a4ae" stroke-width="2" marker-end="url(#arrow-sofa)" />
      <text x="0" y="-85" text-anchor="middle" fill="#90a4ae" font-size="10">Sofa Facing (+X / Studio)</text>
    </g>

    <!-- Side Accent Table -->
    <circle cx="-190" cy="-210" r="22" fill="#2d2822" stroke="#d4a373" stroke-width="1.5" />
    <text x="-190" y="-240" text-anchor="middle" fill="#b0bec5" font-size="9">Side Table</text>
  </g>

  <!-- ==================== ZONE D: CREATIVE GALLERY ==================== -->
  <g id="zone-d">
    <!-- Zone Boundary -->
    <rect x="120" y="-440" width="300" height="250" rx="8" fill="rgba(255,255,255,0.02)" stroke="rgba(212,163,115,0.3)" stroke-width="1" stroke-dasharray="3 3"/>
    <text x="135" y="-420" fill="#d4a373" font-size="11" font-weight="600" letter-spacing="1">ZONE D: CREATIVE GALLERY</text>

    <!-- Lightweight Gallery Flat (Width 3.6m, Pos: +2.6m, -3.8m, Rot: -18°) -->
    <g transform="translate(260, -380) rotate(-18)">
      <rect x="-180" y="-4" width="360" height="8" rx="2" fill="#e8e4df" stroke="#b0aba4" stroke-width="1.5" />
      
      <!-- 3 Framed Posters (Equal spacing 1.05m, equal height) -->
      <rect x="-145" y="-10" width="80" height="6" fill="#1a1918" stroke="#d4a373" stroke-width="1" />
      <text x="-105" y="-16" text-anchor="middle" fill="#faedcd" font-size="9">ANAMORPHIC</text>

      <rect x="-40" y="-10" width="80" height="6" fill="#1a1918" stroke="#d4a373" stroke-width="1" />
      <text x="0" y="-16" text-anchor="middle" fill="#faedcd" font-size="9">CHROMATIC</text>

      <rect x="65" y="-10" width="80" height="6" fill="#1a1918" stroke="#d4a373" stroke-width="1" />
      <text x="105" y="-16" text-anchor="middle" fill="#faedcd" font-size="9">MONOLITH</text>
    </g>

    <!-- Plinth + Abstract Chrome Sculpture (Pos: +1.8m, -2.5m) -->
    <rect x="155" y="-275" width="55" height="55" rx="3" fill="#181716" stroke="#444" stroke-width="1.5" />
    <circle cx="182" cy="-247" r="18" fill="#546e7a" stroke="#cfd8dc" stroke-width="1.5" />
    <text x="182" y="-285" text-anchor="middle" fill="#cfd8dc" font-size="9">Chrome Sculpture</text>

    <!-- Typography Sculpture (Pos: +3.3m, -2.2m) -->
    <rect x="295" y="-235" width="70" height="40" rx="3" fill="#141312" stroke="#d4a373" stroke-width="1" />
    <text x="330" y="-242" text-anchor="middle" fill="#d4a373" font-size="9">Typography 3D</text>
  </g>

  <!-- ==================== ZONE B: PRODUCT PHOTOGRAPHY SET ==================== -->
  <g id="zone-b">
    <!-- Pedestal Base (Pos: +0.6m, -1.6m) -->
    <circle cx="60" cy="-160" r="32" fill="#1c1a18" stroke="#d4a373" stroke-width="2" />
    <!-- Pedestal Inset Surface -->
    <circle cx="60" cy="-160" r="28" fill="#282624" />
    <!-- Cosmetic Packaging Group (Box + Jar + Dropper + Tube) -->
    <rect x="48" y="-172" width="24" height="24" rx="2" fill="#faedcd" stroke="#d4a373" stroke-width="1" />
    <circle cx="48" cy="-148" r="7" fill="#d4a373" />
    <circle cx="70" cy="-148" r="6" fill="#faedcd" />
    <text x="60" y="-202" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="600">ZONE B: PRODUCT SET</text>
    <text x="60" y="-188" text-anchor="middle" fill="#d4a373" font-size="9">(Cosmetic Packaging Pedestal)</text>
  </g>

  <!-- ==================== ZONE A: MAIN PHOTOGRAPHY RIG ==================== -->
  <g id="zone-a">
    <!-- Camera Sightline Beam to Product Pedestal -->
    <line x1="-40" y1="80" x2="60" y2="-160" stroke="#d4a373" stroke-width="2" stroke-dasharray="5 3" marker-end="url(#arrow-cam)" />
    <text x="35" y="-35" fill="#d4a373" font-size="10" font-weight="600">Camera Sightline (Distance: 2.6m)</text>

    <!-- Studio Tripod + Camera Lens Rig (Pos: -0.4m, +0.8m) -->
    <g transform="translate(-40, 80) rotate(22.6)">
      <!-- 3 Tripod Legs (Two spread laterally in front, one stabilizing rear) -->
      <line x1="0" y1="0" x2="-45" y2="-35" stroke="#37474f" stroke-width="4" stroke-linecap="round" />
      <line x1="0" y1="0" x2="45" y2="-35" stroke="#37474f" stroke-width="4" stroke-linecap="round" />
      <line x1="0" y1="0" x2="0" y2="55" stroke="#37474f" stroke-width="4" stroke-linecap="round" />
      
      <!-- Tripod Head / Platform -->
      <circle cx="0" cy="0" r="14" fill="#212121" stroke="#cfd8dc" stroke-width="1.5" />
      
      <!-- Camera Body & Mounted Lens (Facing along -Z / toward target) -->
      <rect x="-10" y="-24" width="20" height="26" rx="3" fill="#111" stroke="#d4a373" stroke-width="1.5" />
      <!-- Lens Barrel & Front Glass -->
      <circle cx="0" cy="-24" r="8" fill="#1e88e5" stroke="#fff" stroke-width="1" />
      <!-- Forward Vector Arrow -->
      <line x1="0" y1="0" x2="0" y2="-55" stroke="#d4a373" stroke-width="2" marker-end="url(#arrow-cam)" />
    </g>
    <text x="-40" y="150" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="600">ZONE A: CAMERA RIG</text>
    <text x="-40" y="165" text-anchor="middle" fill="#cfd8dc" font-size="9">Tripod + Mounted Lens</text>

    <!-- Octabox Key Light Cone to Product Pedestal -->
    <polygon points="-140,-20 50,-185 70,-135" fill="rgba(255, 244, 230, 0.08)" stroke="rgba(255, 244, 230, 0.2)" stroke-width="1" stroke-dasharray="4 4" />

    <!-- Octabox Softbox Rig (Pos: -1.4m, -0.2m) -->
    <g transform="translate(-140, -20) rotate(55)">
      <!-- Stand Base (3 legs spread) -->
      <line x1="0" y1="0" x2="-30" y2="-20" stroke="#424242" stroke-width="3" />
      <line x1="0" y1="0" x2="30" y2="-20" stroke="#424242" stroke-width="3" />
      <line x1="0" y1="0" x2="0" y2="35" stroke="#424242" stroke-width="3" />
      <circle cx="0" cy="0" r="10" fill="#212121" />

      <!-- Octagonal Softbox Hood & Diffuser -->
      <polygon points="0,-15 22,-30 35,-55 22,-80 0,-95 -22,-80 -35,-55 -22,-30" fill="#263238" stroke="#fff" stroke-width="1.5" />
      <!-- Diffuser Face -->
      <line x1="-35" y1="-55" x2="35" y2="-55" stroke="#fff4e6" stroke-width="3" />
      <!-- Key Light Direction Arrow -->
      <line x1="0" y1="-20" x2="0" y2="-105" stroke="#faedcd" stroke-width="2" marker-end="url(#arrow-octa)" />
    </g>
    <text x="-165" y="45" text-anchor="middle" fill="#ffffff" font-size="11" font-weight="600">OCTABOX RIG</text>
    <text x="-165" y="60" text-anchor="middle" fill="#faedcd" font-size="9">45° Key Light</text>
  </g>

  <!-- Clear Walking Space Clearance Dimensions -->
  <line x1="-240" y1="80" x2="-90" y2="80" stroke="#4caf50" stroke-width="1.5" stroke-dasharray="3 3" />
  <text x="-165" y="98" text-anchor="middle" fill="#4caf50" font-size="10">2.15m Walking Clearance</text>

  <!-- Master Studio Viewport Camera (Bottom Center) -->
  <circle cx="0" cy="460" r="8" fill="#d4a373" stroke="#fff" stroke-width="2" />
  <!-- Camera Frustum Cone -->
  <polygon points="0,460 -360,-420 360,-420" fill="rgba(212,163,115,0.03)" stroke="rgba(212,163,115,0.18)" stroke-width="1" stroke-dasharray="4 4" />
  <text x="0" y="490" text-anchor="middle" fill="#d4a373" font-size="11" font-weight="600">MASTER VIEWPORT CAMERA (0, 1.55, 4.6)</text>
</svg>`;

const outPath = path.join('C:', 'Users', 'Sonu Sheikh', '.gemini', 'antigravity', 'brain', '38eaa1b0-21ca-4668-8770-b7edc549ec10', 'milestone2_1_floorplan_diagram.svg');
fs.writeFileSync(outPath, svg);
console.log('Saved floorplan diagram to', outPath);
