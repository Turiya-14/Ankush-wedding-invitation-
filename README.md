# Vivah Sandesh · Digital Wedding Invitation

A premium, mobile-first wedding invitation microsite: an opening card that flips over to its envelope, lifts the flap and slides the cover photo out onto the page, scratch-to-reveal date, live countdown, events timeline, venue map, a photo gallery that glides sideways as you scroll, background music with a corner on/off button, WhatsApp RSVP and a petal shower of blessings. It is bilingual (it opens in English; the EN | मराठी switch in the top-left corner changes it to Marathi) and fully static: no backend, no database, no API keys.

This copy is set up for **Ankush & Akanksha** (Upasana Lawns, Niphad, 10 December 2026). Numbers and a few details are still placeholders: see the top of [SWAP-LIST.md](SWAP-LIST.md).

**Everything couple-specific lives in `src/content.json`.** Swap that file and the photos and you have a new invitation. See **[SWAP-LIST.md](SWAP-LIST.md)** for the full hand-off checklist.

## Quick start

Requires Node.js 18 or newer (tested on Node 24).

```bash
npm install
npm run dev        # http://localhost:5173 (also on your LAN, so you can open it on a phone)
npm run build      # static site in dist/
npm run preview    # serve dist/ locally at http://localhost:4173
```

## Project layout

```
src/content.json        ← ALL names, dates, text, colours, links and asset paths
public/images/          ← gallery photos (story-N.jpg); the cover uses story-6.jpg (images.cover)
public/og.jpg           ← WhatsApp / social share card (1200 × 630)
public/music/bg.mp3     ← background music (0:28–2:00 of the song, looped)
source-assets/          ← originals that are NOT deployed and NOT in git (printed invitation cards, photos taken out of the gallery)
scripts/generate-placeholders.mjs  ← placeholder photos + og card / touch icon generator
vite.config.js          ← build-time plugin: <title>, Open Graph/Twitter tags, theme, favicon, music check,
                          pre-rendered opening gate, inlined CSS
src/main.js             ← boots the page
src/sections/*.js       ← one module per section (gate, cover, invitation, …)
src/sections/gate-markup.js ← gate HTML as a pure function of content.json (used at build time and as fallback)
src/lib/*.js            ← i18n, IST time, calendar (.ics), petals, music, SVG ornaments,
                          progressive rendering (progressive.js) and scroll motion (motion.js)
src/styles/main.css     ← all styling (colours come from content.json)
```

## Changing content

Edit `src/content.json`. Every visible string has an `en` (English) and an `mr` (Marathi) value:

```json
"venue": { "name": { "en": "Upasana Lawns", "mr": "उपासना लॉन्स" } }
```

- **Dates** are ISO 8601 with the India offset: `"2026-12-10T12:36:00+05:30"`.
- **Events** is an array: add, remove or reorder items (there are three now: Mehndi, Haldi, Wedding). `icon` can be `haldi`, `mehndi`, `sangeet`, `baraat`, `wedding`, `reception` or `kalash`. Only the start time is shown; add `"showEnd": true` to show the end time too. `blurb` is an optional one-line description.
- **Directions:** `mapsUrl` (an exact Google Maps link) wins over `mapsQuery` (a search), for the venue and for each event. The map embed always uses `mapsQuery`.
- **Story** is the photo gallery: any number of `{ "photo": "…" }` items, no captions. While it is on screen the page holds it in place and scrolling down slides the photos to the left (`sections/story.js`; `PACE` sets how fast: 0.5 means the photos travel twice as far as the page scrolls). Where the browser supports scroll-driven animations (Chrome, Edge, Samsung Internet, Safari 26+) the browser itself moves the strip in step with the scroll, so it does not lag; other browsers use a scroll listener. With reduced motion it is a normal swipeable row. Tapping a photo opens it full screen. **Contacts** take any number of items.
- **Invitation card (optional, off for this couple):** add `"card": { "image": { "mr": { "src", "width", "height" }, "en": { … } } }` to show the printed card in its own section, swapped with the language. Without the `card` key there is no section.
- **Venue photo** is optional: with `venue.photo` empty, the venue section shows the name, address, map and directions only.
- Every visit opens in `meta.defaultLang` (`"en"` here; `"mr"` also works), the opening card included. The EN | मराठी switch changes the language for that visit; the choice is not remembered, so the link always opens the same way.
- In Marathi, times read like "दुपारी १२:३६ वा." (words in `ui.timeWordsMr`) and numbers use Devanagari digits.
- The invocation, the couple's names and "शुभविवाह" always show in both scripts.

The dev server reloads automatically when `content.json` changes, including the meta tags.

## Fonts

The whole site uses **Poppins** (Google Fonts, weights 300–600) for both English and Marathi, with Nirmala UI / Noto Sans Devanagari as fallbacks. Poppins draws Devanagari digits (१२३) in a Latin style, so Marathi numbers look like 1 2 3 on screen even though the text stores Devanagari digits. The font link is in `index.html`; the font stack is `--f-body` in `src/styles/main.css`.

## Changing the theme

Colours live in `content.theme` (`maroon`, `gold`, `ivory`, `rose`, `text`, `marigold`, `leaf`). They are written into CSS variables at build time and again on load, and every tint, gradient, ornament and petal colour is derived from them. Changing the theme is a content edit; no CSS changes are needed. Keep `text` dark and `ivory` light so body text stays readable (contrast ≥ 4.5:1).

## Changing images

Replace the files in `public/images/` and keep the same names (or change the paths in `content.json`). Sizes and orientations are in [SWAP-LIST.md](SWAP-LIST.md#asset-files). Compress photos before adding them (e.g. squoosh.app, JPG quality 75–80) to keep the first load fast.

Placeholder generator (uses `sharp`, already installed):

```bash
npm run assets             # creates only MISSING placeholder images (never overwrites real photos)
npm run assets -- og       # rebuilds public/og.jpg + apple-touch-icon.png from names, date, city and theme
npm run assets -- --force  # overwrites every placeholder
```

## Music

`public/music/bg.mp3` is a 92-second cut of the song (0:28 to 2:00, so it opens just before the first line is sung), with a short fade-in and a 5-second fade-out so the loop is smooth. It is 128 kbps, about 1.5 MB, and is only downloaded when the guest taps "Tap to open", where it starts. Browsers only allow sound after a tap.

- The round speaker button in the top-right corner turns it on and off (the language switch is top-left). If a guest switches it off before opening, opening does not switch it back on.
- To re-cut it from the full song (needs ffmpeg), changing `-ss` (start) and `-t` (length) in seconds:

  ```bash
  ffmpeg -ss 28 -t 92 -i song.mp3 -map 0:a:0 -map_metadata -1 -af "afade=t=in:st=0:d=1.2,afade=t=out:st=87:d=5" -c:a libmp3lame -b:a 128k public/music/bg.mp3
  ```
- If the file is missing, the build notices and the music button never appears. No request is made, so nothing shows in the console.
- If the file exists but can't be played, the button hides itself.
- `music.enabled: false` turns music off entirely.
- After adding or removing the file while `npm run dev` is running, reload the page.

## Turning RSVP off

Set `"rsvp": { "enabled": false, … }`. The RSVP section and its bottom-bar button disappear. Nothing is ever stored: RSVP just opens WhatsApp with a pre-filled message, in the guest's current language, or starts a phone call.

## Deploying

`npm run build` produces a static `dist/` folder.

**Before deploying, set `meta.siteUrl`** to the final address. For this site it is `https://ankush-akanksha.vivahsandesh.com`. The share image URL in the link preview is built from it. A subdomain may only contain letters, digits and hyphens (no `&` or spaces).

The live site is on **Vercel** (`https://ankush-wedding-invitation.vercel.app`), connected to the GitHub repo: every push to `main` redeploys it. The Cloudflare Pages project below was set up earlier and is not the one in use.

### Cloudflare Pages

The site is the Pages project **`ankush-akanksha`** (`https://ankush-akanksha.pages.dev`). It is uploaded from this computer, not built from GitHub, so a push to GitHub does **not** change the live site. To publish a change:

```
npm run deploy
```

This builds and uploads `dist/` with Wrangler (the first time it opens a browser window to log in to Cloudflare). If the Cloudflare login has access to more than one account, set `CLOUDFLARE_ACCOUNT_ID` first. `public/_headers` sets the cache rules (hashed `/assets/*` for a year, photos and music for a day).

**Custom subdomain:**

1. Cloudflare: Workers & Pages → `ankush-akanksha` → **Custom domains** → **Set up a custom domain** → `ankush-akanksha.vivahsandesh.com`.
2. The DNS for vivahsandesh.com is on the web host (nameservers `ns1/ns2.bh-74.webhostbox.net`, not Hostinger's and not Cloudflare's). In its cPanel → **Zone Editor**, add a **CNAME**: name `ankush-akanksha`, target `ankush-akanksha.pages.dev`. No A record is needed. Cloudflare then shows the domain as Active and issues HTTPS on its own (usually within 5–30 minutes).

If the domain's DNS is ever moved to Cloudflare, step 2 becomes one click.

### Vercel

1. Push the project to GitHub/GitLab, then **Add New → Project** in Vercel and import it. The framework preset is **Vite**: build `npm run build`, output `dist` (already in `vercel.json`).
2. **Custom subdomain:** Project → Settings → Domains → add `ankush-akanksha.vivahsandesh.com`. At your DNS provider, add a **CNAME** record `ankush-akanksha` → `cname.vercel-dns.com`. HTTPS is automatic.

Or deploy from the terminal: `npx vercel` (preview), then `npx vercel --prod`.

### Netlify

1. **Add new site → Import an existing project**. `netlify.toml` already sets build `npm run build` and publish `dist`. Or drag the `dist/` folder onto app.netlify.com/drop.
2. **Custom subdomain:** Site configuration → Domain management → Add a domain → `ankush-akanksha.vivahsandesh.com`. At your DNS provider, add a **CNAME** `ankush-akanksha` → `<your-site>.netlify.app`. HTTPS is automatic.

The Vercel and Netlify configs cache hashed `/assets/*` files for a year and photos for a day.

## Testing link previews (WhatsApp / CPaaS)

The `<title>`, description and Open Graph/Twitter tags are written into `index.html` **at build time** from `content.json`, so previews work without JavaScript.

1. Deploy, then open `https://developers.facebook.com/tools/debug/` (WhatsApp uses the same Open Graph tags), paste the URL and click **Scrape Again**. You should see the og card, the title and the description. `https://www.opengraph.xyz` is a quick alternative.
2. Send the link to yourself on WhatsApp. **WhatsApp caches previews per URL**; after changing `og.jpg`, share `https://…/?v=2` to force a fresh preview.
3. Keep `og.jpg` under ~300 KB and 1200 × 630. WhatsApp skips large images.
4. Previews need a public https URL. They can't be tested on `localhost`.

## Testing helpers

| URL | What it does |
|---|---|
| `/?now=2026-12-10T13:00` | Pretends it is that moment in **IST** (the clock keeps ticking from there). Shows a small "Test time" badge. Use it to check the countdown, the wedding-day "Wedding today" ribbon (`2026-12-10…`) and the thank-you line after the last event (`2026-12-11`). |
| `/?open` | Skips the opening gate for that one load (handy while editing content). The page then takes `open` out of the address, so a reload shows the gate again. |
| `/?open&now=2026-12-10T13:00` | Both together. |

Countdown logic, all in Asia/Kolkata time: it counts down to the next upcoming event, switches to "Today!" on the wedding day (and while the ceremony runs past midnight), and shows a thank-you line after the last event ends.

## Performance

How the page stays fast on mid-range phones:

- **The gate paints before any JavaScript.** At build time the opening card is written into `index.html` (from `content.json`) and the CSS is inlined, so the first paint needs one request. The script then wires up the button.
- **Nothing behind the card is painted.** The page stays hidden until the card has flipped over and is still for a moment (the table still covers it then). The sections below the cover start with `content-visibility: hidden` and are switched on one at a time, in idle moments, after the card has gone (`src/lib/progressive.js`). Jumping from the bottom bar renders anything still waiting first.
- **The gallery is one transform per frame.** It listens to scrolling only while it is near the screen and moves the whole strip with a single `translate3d`; its photos start loading just before it arrives.
- **Scroll effects load late.** Entrance reveals use an IntersectionObserver plus CSS transitions. GSAP ScrollTrigger (parallax, the drawing timeline line) is a separate chunk, loaded once every section is rendered.
- **The opening card only moves layers.** The card, its shadow, the envelope flap and the photo sit on their own layers from the start and the opening animates only `transform`/`opacity`; the flap's gold lining is drawn ahead and just switched on. The photo is measured just before it flies, so it lands exactly on the cover's arch frame at any screen size.
- **Looping decorations are cheap.** The glint on the card, button ring, music button ring and live dot animate only `transform`/`opacity`, which runs on the GPU. The marigold garlands and diya flames animate inside SVG, so they run only while on screen.

Measured with Lighthouse 12 (mobile, simulated throttling) on the production build with the real photos: Performance 99, Accessibility 100, Best Practices 100, SEO 100. That gives FCP 1.1 s, LCP 1.7 s, Total Blocking Time ~110 ms and CLS 0.007. Gallery photos load only when the guest scrolls near them, and the music only after the tap.

**Measuring it yourself:** after deploying, use [PageSpeed Insights](https://pagespeed.web.dev) (mobile), or Lighthouse in Chrome DevTools in an Incognito window, and run it twice. In a browser that has just started, the GPU first has to compile its drawing shaders. On some Windows PCs the very first run then scores far lower (40–80) than the following ones; that is a property of the test browser, not the page. Use `npm run build && npm run preview` to test locally; the dev server (`npm run dev`) is not optimised and scores low by design.

## Browser support & quality notes

- Mobile-first, tested at 360 / 390 / 430 px widths. iPhone Safari 16.4+ and Android Chrome. Larger screens show a centred 520 px column with a decorative surround.
- Respects `prefers-reduced-motion` (no card flip, parallax or petals; the card fades and content is shown instantly).
- Real buttons, alt text, visible focus rings, `lang` switches with the language (`mr` / `en`), the page stays inert until the gate is opened, and the lightbox is a native `<dialog>`.
- Images below the fold are lazy-loaded; the cover is preloaded; the Google Maps embed loads only when the guest scrolls near it.
