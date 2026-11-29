# 10PIXELS — photography studio website (Next.js + React Three Fiber)

## Run
```
npm install
npm run dev      # http://localhost:3000
npm run build
```
Delete any old `.next` folder first.

## Environment (merged)
`public/assets/environments/studio_merged_4k.exr` = **Christmas Photo Studio 06** with the **two pedestal cameras + monitor cart from `tv_studio_4k.exr`** composited onto the empty floor in front of the curtains (cut-out, exposure/colour-matched, contact shadow). The "Happy New Year" wall sign is replaced with the 10PIXELS mark (champagne, lit to match the room). It is the `primary` environment in `src/lib/asset-manifest.js` and drives both the 360° hero and the 3D studio section. The two original EXRs are untouched in the same folder. Your TV-wall favicon patch was moved to `src/lib/hdr.tv-wall-patch.reference.js` (not imported).
To change the hero's opening angle: `HeroPanorama.js` (`- 1.2`).

## Home page (top to bottom)
Hero (360° EXR, scroll turns the room) → intro + stats → showreel (scroll-scrubbed, with **Play reel** fullscreen player) → **Hold to expose** shutter interaction → 3D studio → **featured work list** with cursor preview → **pinned horizontal "How a session runs"** → **On set** → services → "Keep scrolling" → footer with **enquiry form** + newsletter.

## Ideas used
- trionn.com: hold-to-interact hero idea (→ "Hold to expose"), key-facts stats, in-page enquiry form with service + budget, "book a 30-minute call".
- lusion.co: Play Reel player, project list, pinned process, big closing statement, newsletter, "keep scrolling" next-page prompt.

## Forms and audio
Enquiry, newsletter and the call scheduler have no backend: they open a pre-filled email to `SITE.email`. Replace `send()` / `submit()` with your form service when ready. Audio is synthesised (top-right Sound toggle); drop a loop at `public/audio/ambient.mp3` to use your own.

## Content
All copy in `src/lib/content.js`. PLACEHOLDER items (email, currency, stats, concept sets, sample awards/articles, team, FAQ terms) are stand-ins; replace before launch.
