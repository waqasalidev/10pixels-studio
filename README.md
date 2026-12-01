# 10PIXELS — Photography & Creative Studio Website

A bespoke, interactive photography and creative studio website built with **Next.js 16 (App Router)**, **GSAP + ScrollTrigger**, **Three.js / React Three Fiber**, **Lenis smooth scroll**, and **Sanity CMS**.

- **Production Domains:** `https://10pixels.studio` · `https://www.10pixels.studio`
- **Studio Contact Email:** `info@10pixels.studio`
- **Admin CMS Route:** `/admin`

---

## 1. Tech Stack

| Layer | Technology |
| :--- | :--- |
| **Framework** | Next.js `^16.4.6` (Turbopack, App Router, SSG + 1h ISR) |
| **UI Library** | React `^19.3.1` |
| **Animations** | GSAP `^3.15.1` (`ScrollTrigger`), CSS3, SVG Turbulence Displacement, WebGL Fragment Shaders |
| **3D & WebGL** | Three.js `^0.187.0`, `@react-three/fiber`, `@react-three/drei` |
| **Smooth Scroll** | Lenis `^1.3.28` |
| **Headless CMS** | Sanity `^6.25.0`, `next-sanity`, `@sanity/image-url` |
| **Email Delivery** | Resend REST API (`/api/enquiry`) |
| **Deployment** | Vercel (Serverless + Static Edge) |

---

## 2. Pages & Routes Overview

| Route | Description |
| :--- | :--- |
| `/` | **Homepage:** `LogoBlast` gold hero → `Intro` → `ProjectsOrbit` (Selected work) → `WorksSection` (Our services with floating preview) → `ProcessScroll` → `NextPage` |
| `/work` | **Work Archive:** Trionn-inspired kinetic hero, alternating split showcase with GSAP tilt/parallax + magnetic `VIEW ↗` pill, category filters, Index list mode, and **Interactive Strobe Flashlight & RAW-vs-Grade Lab** |
| `/work/[slug]` | Dynamic & statically generated shoot case studies (21 default shoots + Sanity projects) |
| `/services` | **Studio Services:** Kinetic hero, alternating service units with live lighting tint presets (`Gold 3800K`, `Daylight 5600K`, `Tungsten 3200K`, `Noir`), **Three.js 3D Studio Light Sculptor**, Equipment stack, and Shoot process |
| `/services/[slug]` | Individual service detail pages |
| `/about` | **About 10PIXELS:** Kinetic hero, **Interactive Draggable Darkroom Proof Table**, Experience counter + lighting strips, Studio values, Words from set, Brands, and **35mm Darkroom Loupe Lightbox** |
| `/contact` | **Contact & Bookings:** Kinetic hero with swinging studio key-light pendulum, **Interactive Leaf-Shutter Stage Pass Builder**, Studio stage hours/location, FAQs, and unified booking form |
| `/insights` | **Studio Notes:** WebGL hero, category filters, and article rows with floating cursor-tracked preview |
| `/insights/[slug]` | Full article pages with cover parallax and next-note navigation |
| `/studio` | Interactive 3D Three.js Studio Walkthrough (`StudioCanvas` & `StudioScene`) |
| `/projects`, `/projects/[slug]` | Classic portfolio index & case study routes |
| `/careers`, `/privacy-policy` | Studio careers & privacy policy pages |
| `/admin` | Embedded **Sanity Studio CMS** (navbar hidden on `/admin`) |
| `/api/enquiry` | `POST` endpoint validating form data and sending emails via Resend |
| `/api/revalidate` | `POST` webhook endpoint for on-demand Sanity CMS cache revalidation |
| `/robots.txt` | Generated dynamically from `src/app/robots.js` |

---

## 3. Design System & Theme Support

- **Dark & Light Themes:** Full theme switching (`data-theme="dark"` / `data-theme="light"`) via `ThemeSwitch` in the menu overlay, persisted in `localStorage` (`tp-theme`).
- **Color Palette:** Obsidian (`#090908`), Charcoal Surface (`#141312`), Studio Ivory (`#f7f5f0`), and Studio Gold (`#d9b27c` dark / `#b8883e` light).
- **Header:** Transparent over the homepage hero (`#top`) and **Dark Frosted Glass** (`.is-glass`) on all remaining homepage sections and subpages. Automatically hidden on `/admin`.
- **Custom Cursor:** Default OS pointer stays visible with a smooth GSAP-tracked gold halo circle (`.cursor__circle`, desktop pointer devices only).
- **Footer:** Global booking enquiry form (`EnquiryForm`), newsletter signup, 4-column studio navigation (`Contact.js`), and theme-adaptive `10pixels logo.png` watermark.

---

## 4. Folder Structure

```text
├── public/
│   ├── 10pixels logo.png             # Main studio wordmark
│   ├── 10pixels Favicon.png          # Brand mark / favicon
│   ├── assets/
│   │   ├── 3d-models/                # GLTF/BIN 3D studio props & camera models
│   │   ├── environments/             # EXR & JPG studio stage backdrops
│   │   ├── fonts/                    # Self-hosted Inter Tight, Geist Mono, Nanum Pen Script
│   │   ├── posters/                  # Editorial SVG posters
│   │   └── work/                     # Studio photography showcase images
│   └── frames/                       # Studio motion frame sequences
├── src/
│   ├── app/
│   │   ├── layout.js                 # Root layout, metadata, robots noindex directive, Shell & Footer
│   │   ├── page.js                   # Homepage
│   │   ├── robots.js                 # Search engine crawling rules (Allow: /)
│   │   ├── work/                     # /work & /work/[slug]
│   │   ├── services/                 # /services & /services/[slug]
│   │   ├── about/                    # /about
│   │   ├── contact/                  # /contact
│   │   ├── insights/                 # /insights & /insights/[slug]
│   │   ├── studio/                   # /studio 3D experience
│   │   ├── admin/[[...tool]]/        # Embedded Sanity Studio
│   │   └── api/                      # /api/enquiry & /api/revalidate
│   ├── components/
│   │   ├── sections/                 # Homepage & global sections (LogoBlast, ProjectsOrbit, WorksSection, Contact, etc.)
│   │   ├── studio/                   # Three.js studio scene & lighting components
│   │   ├── studio-pack/              # Interactive subpage components (RawVsFinalStage, LightSculptor3D, DarkroomTable, etc.)
│   │   └── ui/                       # Header, MenuOverlay, Cursor, SmoothScroll, BookingModal, Shell
│   ├── lib/
│   │   ├── cms.js                    # Sanity fetchers with automatic static fallbacks
│   │   ├── content.js                # Default site copy, MENU, PROJECTS, SERVICES, INSIGHTS, FAQ
│   │   └── studioPackProjects.js     # Default 21-shoot /work archive data
│   ├── sanity/
│   │   ├── env.js                    # Sanity projectId, dataset, apiVersion
│   │   ├── lib/                      # Sanity client, image URL builder, GROQ queries
│   │   └── schemaTypes/              # Sanity document schemas
│   └── styles/
│       ├── globals.css               # Core design system, homepage, header, cursor, footer
│       └── studio-pack.css           # Subpage & interactive studio showcase styles
├── sanity.config.js                  # Sanity Studio configuration
├── next.config.mjs                   # Next.js configuration
└── .gitignore                        # Ignores .env, .env.*, .next/, .sanity/, .vercel/
```

---

## 5. Local Development Setup

### Prerequisites
- Node.js `18+` (or `20+` LTS)
- npm

### Installation & Running
```bash
# 1. Install dependencies
npm install

# 2. Create a .env file in the project root (see Environment Variables below)

# 3. Start local development server (http://localhost:3000)
npm run dev

# 4. Run production build
npm run build

# 5. Start production server locally
npm start
```

> **Note:** On Windows, `.env` and `.env.*` are gitignored and never committed to GitHub.

---

## 6. Environment Variables

Create a `.env` file locally (and add the same variables in **Vercel → Project → Settings → Environment Variables**):

```env
# Sanity CMS (from https://www.sanity.io/manage)
NEXT_PUBLIC_SANITY_PROJECT_ID=your_sanity_project_id
NEXT_PUBLIC_SANITY_DATASET=production
NEXT_PUBLIC_SANITY_API_VERSION=2026-01-01

# Secret token for Sanity -> Next.js on-demand revalidation (/api/revalidate)
SANITY_REVALIDATE_SECRET=your_random_secret_string

# Resend Email API (from https://resend.com)
RESEND_API_KEY=re_your_api_key
CONTACT_TO_EMAIL=info@10pixels.studio
CONTACT_FROM_EMAIL=10PIXELS <noreply@10pixels.studio>
```

---

## 7. Sanity CMS (`/admin`) Guide

### Initial Sanity Setup
1. Open [sanity.io/manage](https://www.sanity.io/manage) and select your **10PIXELS** project.
2. Go to **API → CORS Origins → Add CORS origin** and add all trusted origins with **Allow credentials: ON**:
   - `http://localhost:3000`
   - `https://10pixels.studio`
   - `https://www.10pixels.studio`
3. *(Optional)* Go to **API → Webhooks → Create webhook** to trigger instant updates on publish:
   - **URL:** `https://10pixels.studio/api/revalidate?secret=YOUR_SANITY_REVALIDATE_SECRET`
   - **Trigger on:** Create, Update, Delete

### Editable Schemas in `/admin`
- **Projects (`project`):** Title, slug, tag, tags, year, cover image, gallery, role, services, summary, sort order.
- **Services (`service`):** Number, title, slug, stage/audience, description, deliverables, service image, sort order.
- **Insights (`insight`):** Tag, date, read time, title, slug, excerpt, body paragraphs.
- **FAQs (`faq`):** Question, answer, sort order.
- **Team Members (`teamMember`):** Name, role, portrait image, sort order.
- **Site Settings (`siteSettings`):** Studio name, SEO title/description, contact email (`info@10pixels.studio`), currency, hero headline/subline, studio location/hours, about headline/years/values/brands/testimonials, darkroom prints, and behind-the-lens gallery.

> **Fallback Behavior:** If Sanity has no published documents for a section or `NEXT_PUBLIC_SANITY_PROJECT_ID` is not set, `src/lib/cms.js` automatically falls back to `src/lib/content.js` and `src/lib/studioPackProjects.js`.

---

## 8. Contact Form & Email Setup (Resend)

Enquiry forms submit `POST` requests to `src/app/api/enquiry/route.js`.

To deliver enquiries directly to **`info@10pixels.studio`**:
1. Log in to [resend.com](https://resend.com) → **Domains → Add Domain** → add `10pixels.studio`.
2. Add the provided DNS records (DKIM/SPF) in your domain's DNS panel and verify.
3. Create an API key under **API Keys** and set `RESEND_API_KEY`, `CONTACT_TO_EMAIL=info@10pixels.studio`, and `CONTACT_FROM_EMAIL=10PIXELS <noreply@10pixels.studio>` in Vercel Environment Variables.
4. **Redeploy** on Vercel.

---

## 9. Search Engine Indexing (Temporary Restriction & Launch Guide)

Currently, the site is **publicly accessible** at `https://10pixels.studio` and `https://www.10pixels.studio`, with a **temporary `noindex` restriction** so search engines do not index it before official SEO launch:

- `src/app/robots.js` serves `User-Agent: *` and `Allow: /` so crawlers can read the meta tags.
- `src/app/layout.js` sets `robots: { index: false, follow: false, googleBot: { index: false, follow: false } }`.

### How to Enable Google Indexing Later
1. Open `src/app/layout.js` and change `false` to `true`:
   ```javascript
   robots: {
     index: true,
     follow: true,
     googleBot: {
       index: true,
       follow: true,
     },
   },
   ```
2. Keep `src/app/robots.js` as-is (`Allow: /`).
3. Commit and deploy.

---

## 10. Git & Vercel Deployment

### Standard Push
```bash
git add -A
git commit -m "Your commit message"
git push
```

### Switching to a Different GitHub Account / Repository
```bash
git remote set-url origin https://github.com/NEW_USERNAME/NEW_REPO.git
git push -u origin main
```
*(On Windows, if old GitHub credentials are cached, clear `git:https://github.com` in **Windows Credential Manager → Windows Credentials**).*
