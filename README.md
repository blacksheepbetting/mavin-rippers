# Mavin Rippers

A responsive roller hockey team website with a featured **Rip City Tournament** tab, plus Home, Scores, Schedule, and The Team.

**Stage:** client template suggestion. **Full launch target:** mid-December 2026. **Tournament month:** March 2027. The GitHub Pages URL is a concept preview; a `noindex,nofollow` tag keeps this review version out of search indexing.

## Included in this version

- Dedicated tournament hub with section navigation, registration status, divisions, format, venue, FAQ, and downloadable resource support
- Searchable scores and schedule, event/division/status filters, and direct game links
- Team records calculated from published final scores (games played, wins/losses/draws, goals for/against, and goal difference)
- News dispatch, roster, partner, and gallery sections driven by owner content
- Accessible photo lightbox, mobile menu, reduced-motion support, and calendar export once dates are confirmed
- Self-hosted typography, one labeled AI image placeholder, and no emoji icons

No live score feed or registration payment system is connected. Those links and records are ready to be added when the owners provide them.

Design uses black, hot pink, electric cyan, and white from the supplied color reference. The US Roller Cup site inspired the event-focused information structure. No branding or code was copied from that site.

## Run locally

No installation or build step is needed. From this folder:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173`. Hash routes work on GitHub Pages without rewrites.

## Owner updates

Edit **site-data.js** to add confirmed tournament dates, venue, location, divisions, registration and rules links, game results, roster, social links, and a public contact email. Unknown fields are intentionally `null`, with no invented scores, players, sponsors, dates, or registration offers.

Additional tournament fields include `address`, `mapUrl`, `registrationDeadline`, `entryFee`, `formatLabel`, `gameGuarantee`, and `downloads` (`{title, url, type}`). Dates are shown as March 2027 until exact dates are confirmed.

`updates` uses `{title, date, category, excerpt, url}`. `gallery` uses `{src, alt, caption, credit}`. `partners` uses `{name, logo, url}`. Add only verified owner-approved content. Gallery photos open in a keyboard-accessible viewer. External links open safely in a new tab.

Before the mid-December launch, replace the hero with an owner-approved photo, confirm the final team name/logo, add public contact and social links, confirm the tournament details and registration destination, and remove the preview robots tag and concept label when approved for the official launch.

An example game record (illustrative only; replace before adding):

```js
{
  id: 'game-001',
  date: '2027-06-12T10:00:00-04:00', // example, not a tournament announcement
  division: 'Division name',
  home: 'Mavin Rippers',
  away: 'Opponent name',
  homeScore: null,
  awayScore: null,
  status: 'scheduled', // scheduled, live, or final
  venue: 'Confirmed rink',
  tournament: 'Rip City Tournament'
}
```

Scores and schedule filters render these records automatically. Scores are manually maintained; no external live-score feed is connected. The registration button appears only when an official URL is added. Add `startDate` and optional `endDate` as ISO timestamps with timezone to enable a downloadable calendar event.

Roster records use `{ name, number, position, photo }`. Photo is a relative asset path or HTTPS URL, or `null`. No player photos are generated.

## Replace the single AI placeholder

The only AI image is **assets/hero-placeholder.webp**, made with the built-in image generation tool as temporary rink artwork. The tournament poster, MR monogram, and icons are code graphics.

1. Place an owner-approved real photo in `assets/`.
2. Set `heroImage` in `site-data.js` to its relative path.
3. Set `heroImageIsPlaceholder: false` to remove the concept-image label.

Use a landscape image, with the subject toward the right so the headline stays readable. Suggested width: 1600–2400 pixels. See [ASSETS.md](ASSETS.md) for the generation prompt and font license.

## GitHub Pages

Publish the `main` branch from the repository root in **Settings → Pages → Deploy from a branch**. The `.nojekyll` file preserves the plain static source. No API keys, build service, or paid dependencies are needed.

## Files

- `index.html` — document shell, navigation, footer, metadata
- `styles.css` — responsive styling and motion preferences
- `app.js` — page routes, content rendering, filters, mobile menu, calendar download
- `site-data.js` — owner-editable content
- `assets/` — single placeholder image, font, favicon, and font license

Accessibility includes keyboard navigation, visible focus styles, a skip link, semantic headings, accessible filter labels, reduced-motion support, and mobile navigation with Escape-to-close.
