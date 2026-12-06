# SWAP-LIST · hand-off checklist

Everything couple-specific lives in **one file, `src/content.json`**, plus the asset files listed below.
No other file needs to change for a new couple.

Every visible string is `{ "en": "…", "mr": "…" }` (English and Marathi). A plain string is also accepted, and it is shown unchanged in both languages.
All dates are ISO 8601 with the India offset, e.g. `2026-12-10T12:36:00+05:30`.

## Still to confirm for Ankush & Akanksha

These are filled in but are **placeholders or assumptions**, not facts from the family:

| What | Current value | Key |
|---|---|---|
| RSVP WhatsApp / call number | +91 99000 00000 (dummy) | `rsvp.whatsapp`, `rsvp.phone` |
| Contact numbers | +91 99000 11111 / 22222 (dummy) | `contacts.*.phone` |
| Mehndi date, time and place | 8 Dec, 4 PM, Kasar family home, Shevge Darna (assumed; the reference sites said "date to follow") | `events.0` |
| Event end times | assumed; only start times are shown on the page | `events.*.endISO` |
| RSVP-by date | 7 December | `rsvp.byDate` |

The printed invitation cards are kept in `source-assets/cards/` and are not on the site (the Marathi one shows a real mobile number).

## Quick order of work

1. Replace the photos in `public/images/` (same file names, sizes below).
2. Edit `src/content.json` using the table below: names, families, dates, events, venue, RSVP number, contacts, `meta.siteUrl`.
3. Run `npm run assets -- og` to rebuild the share card (`public/og.jpg`) and touch icon from the new names, date, venue and cover photo. Or drop in a hand-designed `og.jpg` instead.
4. Replace `public/music/bg.mp3` if the family wants a different song (README → "Music" has the cut command).
5. Run `npm run dev` and check the page (see "Final checks").
6. Run `npm run build` and deploy `dist/`.

## Asset files

| File | Size (px) | Orientation | Notes |
|---|---|---|---|
| `public/images/story-6.jpg` (cover) | 960 × 1200 or larger | Portrait 4:5 | The cover photo in the gold arch is gallery photo 6 (`images.cover` points at it, so guests download it once). Keep faces in the centre/upper-middle: the arch cuts the top corners. The earlier cover photo is kept in `source-assets/removed-photos/cover-old.jpg`; the share image `og.jpg` still shows it. |
| `public/images/story-1.jpg` … `story-8.jpg` | 960 × 1200 | Portrait 4:5 | Photo gallery, one file per `story` item (add or remove items and files together). JPG under ~150 KB each. No captions. Photos taken out are kept in `source-assets/removed-photos/`. |
| `public/images/venue.jpg` | 1200 × 800 | Landscape 3:2 | Optional. Only used if `venue.photo` is set (it is empty now, so there is no venue photo block). |
| `public/og.jpg` | 1200 × 630 | Landscape 1.91:1 | WhatsApp / social share card. Keep it under 300 KB (WhatsApp skips big images). Keep key content in the centre 630 × 630, because WhatsApp sometimes crops to a square. Regenerate with `npm run assets -- og` (English only: the generator cannot draw Devanagari). |
| `public/apple-touch-icon.png` | 180 × 180 | Square | Home-screen icon. Regenerated with `npm run assets -- og`. |
| `public/music/bg.mp3` | — | — | Background music: 0:28–2:00 of the song, 128 kbps, ~1.5 MB, fades in and out and loops. Starts on "Tap to open"; the corner button turns it off. If missing or broken, the button hides itself. |
| `favicon.svg` | auto | — | Generated at build time from `couple.monogram` and theme colours. Nothing to replace. |

Placeholder generator: `npm run assets` only creates **missing** files, so the real photos are safe. **Do not run `npm run assets -- --force` on this project**: it overwrites every photo with a placeholder.

## Final checks before sharing

- [ ] `meta.siteUrl` is the real live URL (the og:image URL is built from it).
- [ ] Every `startISO` / `endISO` ends in `+05:30`.
- [ ] `rsvp.whatsapp` is digits only with the country code (`91…`), and it is the real number (not 99000…).
- [ ] Open `/?now=2026-12-10T13:00` and check that the "Wedding today" ribbon and "आज शुभविवाह!" appear.
- [ ] Toggle मराठी / EN and check every section in both languages.
- [ ] With the phone's sound on, tap "Tap to open": the song starts, and the top-right speaker button stops and restarts it.
- [ ] Paste the live link into WhatsApp and check the preview (see README → "Testing link previews").
- [ ] Run `npm run build` after the last content change: the opening gate, title and share tags are written into `index.html` at build time.
- [ ] Optional: run PageSpeed Insights on the live link (mobile). See README → "Performance" for how to read the score.

## Every key in `src/content.json`

Optional keys that are not in the file now, but work if added: `couple.hashtag` (shown under the cover), `venue.note` (parking line), `events.*.showEnd: true` (show the end time), `events.*.dressCode` + `events.*.swatches` (dress-code line with two colour dots), `contacts.*.whatsapp` (a different WhatsApp number), `card.image.mr/en` (a printed-card section, see README).

### Page & link preview

| Key path | Current value | What it is |
|---|---|---|
| `meta.siteTitle` | Ankush & Akanksha · Wedding Invitation | Browser tab title and link-preview title. Pattern: "Groom & Bride · Wedding Invitation". |
| `meta.description` | ॥ शुभविवाह ॥ अंकुश व आकांक्षा · Thursday, 10 December 2026 · Upasana Lawns, Pimpalas (Ramache), Niphad | One-line link-preview text (WhatsApp). Names, date and venue. |
| `meta.ogImage` | /og.jpg | Path of the share card in /public. Keep "/og.jpg" and just replace the file. |
| `meta.themeColor` | #5A0F1E | Android browser toolbar colour (hex). Usually the same as theme.maroon. |
| `meta.defaultLang` | en | "en" or "mr": the language every visit opens in. The EN \| मराठी switch changes it for that visit (not remembered). |
| `meta.siteUrl` | https://ankush-akanksha.vivahsandesh.com | Final live URL, https, no trailing slash (e.g. https://name.vivahsandesh.com). Used for the absolute og:image URL, canonical link and calendar entries. |

### Couple

| Key path | Current value | What it is |
|---|---|---|
| `couple.groom.en` | Ankush | First name in English (cover, gate, share card). |
| `couple.groom.mr` | अंकुश | First name in Marathi (Devanagari). |
| `couple.groom.fullEn` | Ankush | Name as printed in the invitation section in English (calendar too). |
| `couple.groom.fullMr` | चि. अंकुश | Name as printed in Marathi, with the honorific (चि. / चि. सौ. कां.). |
| `couple.bride.en` | Akanksha | First name in English (cover, gate, share card). |
| `couple.bride.mr` | आकांक्षा | First name in Marathi (Devanagari). |
| `couple.bride.fullEn` | Akanksha | Name as printed in the invitation section in English (calendar too). |
| `couple.bride.fullMr` | चि. सौ. कां. आकांक्षा | Name as printed in Marathi, with the honorific (चि. / चि. सौ. कां.). |
| `couple.monogram` | A A | Initials separated by a space, e.g. "A A". Used on the wax seal on the opening card, scratch seal, favicon, footer and touch icon. |
| `couple.city.en` | Niphad, Nashik | Town shown under the cover date and on the share card. |
| `couple.city.mr` | निफाड, नाशिक | Town shown under the cover date and on the share card. |

### Families

| Key path | Current value | What it is |
|---|---|---|
| `families.groomParents.en` | Mrs. Mangal & Mr. Balasaheb Sajan Kasar | Groom's parents as they should be printed (under "Eldest son of"). |
| `families.groomParents.mr` | सौ. मंगल व श्री. बाळासाहेब सजन कासार | Groom's parents as they should be printed (under "Eldest son of"). |
| `families.groomPlace.en` | Shevge Darna | Groom's family town, printed under his parents. Remove the key to hide. |
| `families.groomPlace.mr` | शेवगेदारणा | Groom's family town, printed under his parents. Remove the key to hide. |
| `families.brideParents.en` | Mrs. Vaishali & Mr. Sanjay Namdev Holkar | Bride's parents as they should be printed (under "Eldest daughter of"). |
| `families.brideParents.mr` | सौ. वैशाली व श्री. संजय नामदेव होळकर | Bride's parents as they should be printed (under "Eldest daughter of"). |
| `families.bridePlace.en` | Lasalgaon | Bride's family town, printed under her parents. Remove the key to hide. |
| `families.bridePlace.mr` | लासलगांव | Bride's family town, printed under her parents. Remove the key to hide. |
| `families.blessingLine.en` | With the blessings of our elders | Blessings line above the names (elders / grandparents). Remove the key to hide. |
| `families.blessingLine.mr` | ज्येष्ठांच्या आशीर्वादाने | Blessings line above the names (elders / grandparents). Remove the key to hide. |

### Invitation text

| Key path | Current value | What it is |
|---|---|---|
| `invitation.invocation` | ॥ श्री गणेशाय नमः ॥ | Top invocation, always shown as written (e.g. ॥ श्री गणेशाय नमः ॥). |
| `invitation.heading.en` | Shubh Vivah | Invitation heading. Both scripts are always shown. |
| `invitation.heading.mr` | शुभविवाह | Invitation heading. Both scripts are always shown. |
| `invitation.body.en` | With joy, we invite you and your family to the wedding of our children. Please join us and bless the couple as they begin their life together. | Main invitation paragraph. |
| `invitation.body.mr` | आमच्या या शुभमंगल प्रसंगी आपण सहकुटुंब सहपरिवार उपस्थित राहून वधू-वरांस शुभाशीर्वाद द्यावेत, ही नम्र विनंती. | Main invitation paragraph. |

### Wedding date

| Key path | Current value | What it is |
|---|---|---|
| `wedding.dateISO` | 2026-12-10T12:36:00+05:30 | Muhurat, ISO 8601 with +05:30. Drives "Save the date", the countdown, the wedding-day mode and the calendar button under the scratch card. |
| `wedding.muhurat.en` | Muhurat · 12:36 PM | Muhurat line revealed under the scratch seal. |
| `wedding.muhurat.mr` | शुभमुहूर्त · दुपारी १२:३६ वा. | Muhurat line revealed under the scratch seal. |
| `wedding.displayDate.en` | 10 · 12 · 2026 | Date exactly as it should look on the cover and the scratch card (Marathi uses Devanagari digits). |
| `wedding.displayDate.mr` | १० · १२ · २०२६ | Date exactly as it should look on the cover and the scratch card (Marathi uses Devanagari digits). |

### Events (add, remove or reorder freely)

| Key path | Current value | What it is |
|---|---|---|
| `events.0.id` | mehndi | Short unique slug (a-z, -). Used for the .ics file name. |
| `events.0.name.en` | Mehndi | Event name. |
| `events.0.name.mr` | मेहंदी | Event name. |
| `events.0.icon` | mehndi | Icon key: haldi, mehndi, sangeet, baraat, wedding, reception or kalash. |
| `events.0.startISO` | 2026-12-08T16:00:00+05:30 | Start, ISO 8601 with +05:30. This is the time shown on the card. |
| `events.0.endISO` | 2026-12-08T20:00:00+05:30 | End, ISO 8601 with +05:30. Used for the calendar entry and "Live today"; shown on the card only if "showEnd": true is added. |
| `events.0.venue.en` | Kasar family home | Venue name for this event. |
| `events.0.venue.mr` | कासार परिवाराचे निवासस्थान | Venue name for this event. |
| `events.0.address.en` | Shevge Darna, Nashik | Address line under the venue. |
| `events.0.address.mr` | शेवगेदारणा, नाशिक | Address line under the venue. |
| `events.0.mapsQuery` | Shevge Darna, Nashik, Maharashtra | What you would type into Google Maps to find the place. Used when there is no mapsUrl. |
| `events.0.blurb.en` | Henna, songs and an evening with family. | Optional one-line description under the event name. Remove the key to hide. |
| `events.0.blurb.mr` | मेहंदीची नक्षी, गाणी आणि घरच्यांसोबतची संध्याकाळ. | Optional one-line description under the event name. Remove the key to hide. |
| `events.0.accent` | #4F7A3A | Event accent colour (hex): card stripe and icon medallion. |
| `events.1.id` | haldi | Short unique slug (a-z, -). Used for the .ics file name. |
| `events.1.name.en` | Haldi | Event name. |
| `events.1.name.mr` | हळद | Event name. |
| `events.1.icon` | haldi | Icon key: haldi, mehndi, sangeet, baraat, wedding, reception or kalash. |
| `events.1.startISO` | 2026-12-09T19:00:00+05:30 | Start, ISO 8601 with +05:30. This is the time shown on the card. |
| `events.1.endISO` | 2026-12-09T22:00:00+05:30 | End, ISO 8601 with +05:30. Used for the calendar entry and "Live today"; shown on the card only if "showEnd": true is added. |
| `events.1.venue.en` | Upasana Lawns | Venue name for this event. |
| `events.1.venue.mr` | उपासना लॉन्स | Venue name for this event. |
| `events.1.address.en` | Pimpalas (Ramache), Tal. Niphad | Address line under the venue. |
| `events.1.address.mr` | पिंपळस (रामाचे), ता. निफाड | Address line under the venue. |
| `events.1.mapsQuery` | Upasana Lawns, Pimpalas Ramache, Niphad, Nashik | What you would type into Google Maps to find the place. Used when there is no mapsUrl. |
| `events.1.mapsUrl` | https://maps.app.goo.gl/2XmfUT7sLAmZ2FaQ6 | Optional exact Google Maps link (maps.app.goo.gl/…). Wins over mapsQuery for "Get directions". |
| `events.1.blurb.en` | Turmeric, laughter and blessings from the elders. | Optional one-line description under the event name. Remove the key to hide. |
| `events.1.blurb.mr` | हळदीचा रंग, हसू आणि वडीलधाऱ्यांचे आशीर्वाद. | Optional one-line description under the event name. Remove the key to hide. |
| `events.1.accent` | #E0A800 | Event accent colour (hex): card stripe and icon medallion. |
| `events.2.id` | wedding | Short unique slug (a-z, -). Used for the .ics file name. |
| `events.2.name.en` | Wedding | Event name. |
| `events.2.name.mr` | शुभविवाह | Event name. |
| `events.2.icon` | wedding | Icon key: haldi, mehndi, sangeet, baraat, wedding, reception or kalash. |
| `events.2.startISO` | 2026-12-10T12:36:00+05:30 | Start, ISO 8601 with +05:30. This is the time shown on the card. |
| `events.2.endISO` | 2026-12-10T16:00:00+05:30 | End, ISO 8601 with +05:30. Used for the calendar entry and "Live today"; shown on the card only if "showEnd": true is added. |
| `events.2.venue.en` | Upasana Lawns | Venue name for this event. |
| `events.2.venue.mr` | उपासना लॉन्स | Venue name for this event. |
| `events.2.address.en` | Pimpalas (Ramache), Tal. Niphad | Address line under the venue. |
| `events.2.address.mr` | पिंपळस (रामाचे), ता. निफाड | Address line under the venue. |
| `events.2.mapsQuery` | Upasana Lawns, Pimpalas Ramache, Niphad, Nashik | What you would type into Google Maps to find the place. Used when there is no mapsUrl. |
| `events.2.mapsUrl` | https://maps.app.goo.gl/2XmfUT7sLAmZ2FaQ6 | Optional exact Google Maps link (maps.app.goo.gl/…). Wins over mapsQuery for "Get directions". |
| `events.2.blurb.en` | Join us at the muhurat to shower akshata on the couple. | Optional one-line description under the event name. Remove the key to hide. |
| `events.2.blurb.mr` | शुभमुहूर्तावर वधू-वरांवर अक्षता टाकण्यासाठी अवश्य यावे. | Optional one-line description under the event name. Remove the key to hide. |
| `events.2.accent` | #8B1A2B | Event accent colour (hex): card stripe and icon medallion. |

### Main venue

| Key path | Current value | What it is |
|---|---|---|
| `venue.name.en` | Upasana Lawns | Main venue name. |
| `venue.name.mr` | उपासना लॉन्स | Main venue name. |
| `venue.address.en` | Chhatrapati Sambhajinagar – Nashik Highway, Pimpalas (Ramache), Tal. Niphad, Dist. Nashik | Full main venue address. |
| `venue.address.mr` | छत्रपती संभाजीनगर – नाशिक हायवे, पिंपळस (रामाचे), ता. निफाड, जि. नाशिक | Full main venue address. |
| `venue.mapsQuery` | Upasana Lawns, Pimpalas Ramache, Niphad, Nashik | Google Maps search text for the map embed (and directions when there is no mapsUrl). |
| `venue.mapsUrl` | https://maps.app.goo.gl/2XmfUT7sLAmZ2FaQ6 | Exact Google Maps link for the big "Get directions" button and the wedding-day ribbon. |
| `venue.photo` |  | Optional venue photo path (1200 × 800). Empty = no photo block. |

### Photo gallery (any number of photos)

| Key path | Current value | What it is |
|---|---|---|
| `story.0.photo` | /images/story-1.jpg | Gallery photo path (see assets table). Add or remove items freely; no captions are shown. |
| `story.1.photo` | /images/story-2.jpg | Gallery photo path (see assets table). Add or remove items freely; no captions are shown. |
| `story.2.photo` | /images/story-3.jpg | Gallery photo path (see assets table). Add or remove items freely; no captions are shown. |
| `story.3.photo` | /images/story-4.jpg | Gallery photo path (see assets table). Add or remove items freely; no captions are shown. |
| `story.4.photo` | /images/story-5.jpg | Gallery photo path (see assets table). Add or remove items freely; no captions are shown. |
| `story.5.photo` | /images/story-6.jpg | Gallery photo path (see assets table). Add or remove items freely; no captions are shown. |
| `story.6.photo` | /images/story-7.jpg | Gallery photo path (see assets table). Add or remove items freely; no captions are shown. |
| `story.7.photo` | /images/story-8.jpg | Gallery photo path (see assets table). Add or remove items freely; no captions are shown. |

### Images

| Key path | Current value | What it is |
|---|---|---|
| `images.cover` | /images/story-6.jpg | Cover photo path (preloaded for speed). Currently gallery photo 6. It is also the photo that slides out of the envelope when the opening card is tapped. |
| `images.ogImage` | /og.jpg | Same as meta.ogImage (kept for reference). |

### Music

| Key path | Current value | What it is |
|---|---|---|
| `music.src` | /music/bg.mp3 | Background music path, or a full https URL. Missing file = toggle hidden automatically. |
| `music.enabled` | true | false turns music (and the toggle) off completely. |

### RSVP

| Key path | Current value | What it is |
|---|---|---|
| `rsvp.enabled` | true | false removes the RSVP section and its bottom-bar item. |
| `rsvp.whatsapp` | 919900000000 | WhatsApp number for RSVPs: country code + number, digits only (91XXXXXXXXXX). Currently a dummy. |
| `rsvp.phone` | +91 99000 00000 | Phone number on the "Call" button (also used by the wedding-day ribbon). Currently a dummy. |
| `rsvp.byDate.en` | Kindly let us know by 7 December | RSVP deadline line. Remove the key to hide. |
| `rsvp.byDate.mr` | कृपया ७ डिसेंबरपर्यंत कळवावे | RSVP deadline line. Remove the key to hide. |
| `rsvp.message.en` | Namaste! I/we will attend Ankush & Akanksha's wedding. Name: ___ Guests: ___ | Pre-filled WhatsApp message (the guest's current language is sent). |
| `rsvp.message.mr` | नमस्कार! अंकुश व आकांक्षा यांच्या विवाहास मी/आम्ही उपस्थित राहणार आहोत. नाव: ___ एकूण व्यक्ती: ___ | Pre-filled WhatsApp message (the guest's current language is sent). |

### Contacts (any number)

| Key path | Current value | What it is |
|---|---|---|
| `contacts.0.name.en` | Kasar family | Contact name. |
| `contacts.0.name.mr` | कासार परिवार | Contact name. |
| `contacts.0.relation.en` | Groom's side · Shevge Darna | Side / relation line under the name. |
| `contacts.0.relation.mr` | वरपक्ष · शेवगेदारणा | Side / relation line under the name. |
| `contacts.0.phone` | +91 99000 11111 | Phone with country code, for the Call and WhatsApp buttons (add "whatsapp": "91…" for a different WhatsApp number). Currently a dummy. |
| `contacts.1.name.en` | Holkar family | Contact name. |
| `contacts.1.name.mr` | होळकर परिवार | Contact name. |
| `contacts.1.relation.en` | Bride's side · Lasalgaon | Side / relation line under the name. |
| `contacts.1.relation.mr` | वधूपक्ष · लासलगांव | Side / relation line under the name. |
| `contacts.1.phone` | +91 99000 22222 | Phone with country code, for the Call and WhatsApp buttons (add "whatsapp": "91…" for a different WhatsApp number). Currently a dummy. |

### Closing

| Key path | Current value | What it is |
|---|---|---|
| `closing.complimentsLabel.en` | With warm regards | Label above the inviting family (निमंत्रक). |
| `closing.complimentsLabel.mr` | निमंत्रक | Label above the inviting family (निमंत्रक). |
| `closing.complimentsNames.en` | The Kasar Family | Inviting family names. |
| `closing.complimentsNames.mr` | समस्त कासार परिवार | Inviting family names. |
| `closing.line.en` | Your presence is our joy. | Closing line (also shown after the last event ends). |
| `closing.line.mr` | आपली उपस्थिती हाच आमचा आनंद. | Closing line (also shown after the last event ends). |

### Vivah Sandesh brand (normally keep)

| Key path | Current value | What it is |
|---|---|---|
| `brand.name` | Vivah Sandesh | Brand name for og:site_name. Keep. |
| `brand.credit.en` | Made with love by Vivah Sandesh | Footer credit. Keep. |
| `brand.credit.mr` | विवाह संदेश यांनी प्रेमाने साकारले | Footer credit. Keep. |
| `brand.instagram` | https://www.instagram.com/vivahsandesh/ | Brand Instagram URL. Keep. |
| `brand.ctaText.en` | Get your own digital invitation | Footer call-to-action text (sales sample). Keep. |
| `brand.ctaText.mr` | आपले डिजिटल निमंत्रण बनवा | Footer call-to-action text (sales sample). Keep. |
| `brand.ctaUrl` | https://www.instagram.com/vivahsandesh/ | Footer call-to-action link. Keep. |

### Theme colours

| Key path | Current value | What it is |
|---|---|---|
| `theme.maroon` | #5A0F1E | Primary colour (bands, buttons, headings). |
| `theme.gold` | #C9A14A | Accent / ornament colour. All gold tints derive from it. |
| `theme.ivory` | #FFF8EE | Page background. |
| `theme.rose` | #F3D9D3 | Soft tint (backgrounds, rose petals). |
| `theme.text` | #2B1A16 | Body text colour (keep dark for contrast). |
| `theme.marigold` | #F29F05 | Marigold garland + petal colour. |
| `theme.leaf` | #4F7A3A | Mango-leaf / kalash leaf colour. |

### UI labels (normally keep)

| Key path | Current value | What it is |
|---|---|---|
| `ui.youAreInvited.en` | You are invited | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.youAreInvited.mr` | सस्नेह निमंत्रण | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.tapToOpen.en` | Tap to open | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.tapToOpen.mr` | उघडा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.openInvitation.en` | Open the invitation | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.openInvitation.mr` | निमंत्रण उघडा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.weds.en` | & | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.weds.mr` | व | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.and.en` | & | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.and.mr` | आणि | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.scroll.en` | Scroll down | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.scroll.mr` | खाली सरकवा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.sonOf.en` | Eldest son of | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.sonOf.mr` | ज्येष्ठ चिरंजीव | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.daughterOf.en` | Eldest daughter of | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.daughterOf.mr` | ज्येष्ठ कन्या | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.saveTheDate.en` | Save the date | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.saveTheDate.mr` | शुभ दिनांक | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.scratchHint.en` | Rub the golden seal to see the date | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.scratchHint.mr` | तारीख पाहण्यासाठी सोनेरी मुद्रेवर बोट फिरवा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.tapToReveal.en` | Tap to reveal | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.tapToReveal.mr` | तारीख पाहा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.countdownTo.en` | Counting down to | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.countdownTo.mr` | सोहळ्याला उरलेला वेळ | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.days.en` | Days | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.days.mr` | दिवस | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.hours.en` | Hours | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.hours.mr` | तास | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.minutes.en` | Minutes | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.minutes.mr` | मिनिटे | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.seconds.en` | Seconds | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.seconds.mr` | सेकंद | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.today.en` | It's the wedding day! | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.today.mr` | आज शुभविवाह! | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.todayLine.en` | The celebrations have begun. We look forward to seeing you. | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.todayLine.mr` | सोहळा सुरू झाला आहे, आपली वाट पाहत आहोत. | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.thankYou.en` | Thank you for being part of our celebrations. | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.thankYou.mr` | आमच्या आनंदात सहभागी झाल्याबद्दल मनःपूर्वक धन्यवाद. | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.events.en` | Events | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.events.mr` | कार्यक्रम | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.eventsIntro.en` | Three days, three celebrations | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.eventsIntro.mr` | तीन दिवस, तीन सोहळे | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.dressCode.en` | Dress code | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.dressCode.mr` | पेहराव | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.getDirections.en` | Get directions | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.getDirections.mr` | मार्ग पाहा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.addToCalendar.en` | Add to calendar | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.addToCalendar.mr` | कॅलेंडरमध्ये जोडा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.googleCalendar.en` | Google Calendar | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.googleCalendar.mr` | गूगल कॅलेंडर | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.appleCalendar.en` | Apple / Outlook (.ics) | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.appleCalendar.mr` | ॲपल / आउटलुक (.ics) | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.venue.en` | Venue | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.venue.mr` | विवाहस्थळ | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.venueIntro.en` | How to reach | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.venueIntro.mr` | कसे पोहोचाल | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.mapTitle.en` | Map of the venue | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.mapTitle.mr` | विवाहस्थळाचा नकाशा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.ourStory.en` | A few moments | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.ourStory.mr` | आमचे काही क्षण | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.cardTitle.en` | Invitation card | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.cardTitle.mr` | निमंत्रण पत्रिका | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.cardIntro.en` | Tap the card to see it full size | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.cardIntro.mr` | मोठी पाहण्यासाठी पत्रिकेवर स्पर्श करा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.cardAlt.en` | Wedding invitation card of Ankush and Akanksha | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.cardAlt.mr` | अंकुश व आकांक्षा यांची लग्नपत्रिका | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.rsvp.en` | RSVP | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.rsvp.mr` | उपस्थिती | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.rsvpTitle.en` | Kindly confirm your presence | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.rsvpTitle.mr` | आपली उपस्थिती कळवा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.rsvpWhatsapp.en` | Reply on WhatsApp | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.rsvpWhatsapp.mr` | व्हॉट्सॲपवर कळवा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.call.en` | Call | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.call.mr` | कॉल करा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.whatsapp.en` | WhatsApp | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.whatsapp.mr` | व्हॉट्सॲप | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.blessingsTitle.en` | Blessings | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.blessingsTitle.mr` | शुभाशीर्वाद | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.blessingsIntro.en` | Send the couple your blessings with a shower of flowers | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.blessingsIntro.mr` | पुष्पवृष्टी करून वधू-वरांना शुभाशीर्वाद द्या | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.showerBlessings.en` | Send blessings | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.showerBlessings.mr` | आशीर्वाद द्या | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.blessingsThanks.en` | Thank you for your blessings. | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.blessingsThanks.mr` | आपल्या आशीर्वादाबद्दल धन्यवाद. | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.contactUs.en` | For any help | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.contactUs.mr` | संपर्क | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.liveToday.en` | Wedding today | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.liveToday.mr` | आज शुभविवाह | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.directions.en` | Directions | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.directions.mr` | मार्ग | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.music.en` | Music | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.music.mr` | संगीत | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.playMusic.en` | Play music | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.playMusic.mr` | संगीत सुरू करा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.pauseMusic.en` | Pause music | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.pauseMusic.mr` | संगीत थांबवा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.language.en` | Language | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.language.mr` | भाषा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.close.en` | Close | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.close.mr` | बंद करा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.previous.en` | Previous photo | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.previous.mr` | मागील फोटो | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.next.en` | Next photo | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.next.mr` | पुढील फोटो | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.viewPhoto.en` | View photo | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.viewPhoto.mr` | फोटो पाहा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.photo.en` | Ankush and Akanksha | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.photo.mr` | अंकुश आणि आकांक्षा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.instagram.en` | Follow us on Instagram | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.instagram.mr` | इंस्टाग्रामवर फॉलो करा | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.testClock.en` | Test time | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.testClock.mr` | चाचणी वेळ | UI label. Usually unchanged; edit wording if the family prefers. |
| `ui.timeWordsMr.morning` | सकाळी | Marathi time words (सकाळी / दुपारी / सायंकाळी / रात्री + वा.). Rarely changed. |
| `ui.timeWordsMr.afternoon` | दुपारी | Marathi time words (सकाळी / दुपारी / सायंकाळी / रात्री + वा.). Rarely changed. |
| `ui.timeWordsMr.evening` | सायंकाळी | Marathi time words (सकाळी / दुपारी / सायंकाळी / रात्री + वा.). Rarely changed. |
| `ui.timeWordsMr.night` | रात्री | Marathi time words (सकाळी / दुपारी / सायंकाळी / रात्री + वा.). Rarely changed. |
| `ui.timeWordsMr.suffix` | वा. | Marathi time words (सकाळी / दुपारी / सायंकाळी / रात्री + वा.). Rarely changed. |
