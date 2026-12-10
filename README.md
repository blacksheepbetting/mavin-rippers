# Phantom Rippers

A responsive team website with Home, Scores, Schedule, The Team, and a featured Rip City Roller Tournament hub.

**Public launch configuration.** The primary address is `https://www.mavinrippers.com/`, with `mavinrippers.com` redirecting to it. The site remains hosted on GitHub Pages and DNS stays at Porkbun. Search indexing is enabled; social-sharing metadata, canonical URL, robots.txt, and sitemap.xml use the custom domain. The concept-preview footer has been removed.

## December 3 client revisions

- The team’s name is **Phantom Rippers**, spelled Rippers. Website text, navigation branding, page titles, metadata, and calendar producer text use this name. Mavin Hockey remains named as a sponsor; supplied artwork is preserved as provided.
- Registration now requires a choice between **Pay in full** (the current $675 early-bird or $750 regular team rate) and **Reserve a team spot — $100, non-refundable**.
- Choosing the reservation reveals a required non-refundable-fee acknowledgment. The choice, selected amount, and acknowledgment are retained through review/edit and included in the prepared submission data. Switching to full payment clears the reservation acknowledgment.
- The user confirmed on December 4 that the $100 reservation payment is credited toward the full entry fee. The balance due date and early-bird reservation rules remain unconfirmed. Live Stripe checkout is enabled as of December 5, 2026 for the $100 reservation, $675/$750 full-entry options, and the March 28 training signup at $50 per person. A registration receipt does not guarantee a reserved spot.
- The owner-supplied team group photo now fills the homepage hero with CSS fades into the dark page. Desktop places the headline beside the group; mobile places the group above the headline. Responsive 800px/1600px WebP copies preserve the original people and jerseys. `playerImage` keeps the existing individual portrait separate for the team page.

The repository retains its existing `mavin-rippers` name. GitHub Pages redirects its original public URL to the configured custom domain.

## Updated tournament flyer

The latest supplied square flyer is featured on desktop; the portrait layout is shown on mobile without cropping. The resource section provides square, portrait, and landscape versions, and social-sharing metadata uses the new landscape artwork. Division names are 18U, Club/Bronze, and Silver/Gold, confirmed by the user from the latest portrait flyer. The supplied movie has not been added to the website.

## Confirmed event information

From the supplied tournament flyer:

- **Tournament:** March 27, 2027 at Rockville Sportsplex, Rockville, Maryland
- **Regular entry:** $750 per team
- **Early bird:** $675 per team for registration by February 1, 2027
- **Three divisions, confirmed from the updated portrait:** 18U / Club/Bronze / Silver/Gold
- **Prizes:** cash prizes for division winners; Rinkster, Mavin Hockey, and Sickmitts prizes for MVP and top goalies
- **Open training:** John Schiavo, March 28, 2027; $50 per person, limited spots

Exact game times, competition format, roster requirements, game guarantee, the final registration cutoff, and official rules have not been supplied. February 1 is the early-bird cutoff, not an assumed final registration deadline. Training interest does not reserve a training spot.

## Homepage team registration

The homepage contains separate forms for full-team tournament registration and individual March 28 training signup. The team form collects team name, division, payment option, optional city and estimated player count, team contact name, email, phone, optional training interest, and notes. The training form collects the primary attendee, optional additional attendee names, email, phone, spot quantity, and notes. Both forms provide validation, a review screen, and an edit action.

**Registrations go to ashton@mavinrippers.com and the organizer's private Google Sheet.** The Google receiver is deployed and collection is enabled. A clearly labeled synthetic entry passed the complete Safari form on December 4, 2026: the page received its matching confirmation, the notification arrived in Ashton's inbox, and the tracker stored the same reference with notification status `Sent`. After a confirmed registration, the representative can continue to live Stripe checkout for the selected payment.

Drafts remain in page memory while navigating within the site. They are sent only after the representative reviews the details and selects **Submit team registration**. Drafts are not saved to local storage or committed to GitHub. Reloading or closing the page clears a draft.

### Google delivery setup

GitHub Pages serves static files and does not send email on its own. The deployed [Google Apps Script receiver](backend/google-apps-script/README.md) runs in the organizer-owned Google account, stores entries in a private Google Sheet, and notifies Ashton. The public endpoint accepts submissions; it provides no access to read the tracker.

In `site-data.js`, `registration` contains:

```js
registration: {
  organizerEmail: 'ashton@mavinrippers.com',
  provider: 'google-apps-script',
  endpoint: 'https://script.google.com/macros/s/<deployment-id>/exec', // Actual verified URL is in site-data.js.
  enabled: true
}
```

`organizerEmail` alone does not enable sending. Never place private API keys or email-service credentials in these public files.

The client sends JSON containing the form fields, a stable `submissionId`, `paymentOption` (`full` or `reserve`), `reservationAcknowledged`, event name/date, `listedEntryFee`, `selectedPaymentAmount`, `reservationFeeNonRefundable`, `paymentStatus: 'not_collected'`, currency USD, `trainingInterestIsBooking: false`, and an empty `_gotcha` honeypot. For Google Apps Script it uses a safelisted `text/plain;charset=utf-8` request and requires readable JSON with `success: true` and the matching `submissionId`. A rejected, opaque, or mismatched response never displays success. The receiver validates entries, calculates its own prices, returns the saved `listedEntryFee` and `selectedPaymentAmount` with `currency: 'USD'` and `paymentStatus: 'not_collected'`, and reuses an existing row on an unchanged retry. The form includes a timeout and prevents repeated submission after confirmed success.

### Stripe checkout

Live checkout is enabled (`payments.enabled: true`, `mode: 'live'`) for $100 reservations, $675 early-bird entry, $750 regular entry, and March 28 training at $50 per person. The training Payment Link is active with adjustable quantity from 1–99 and full-name collection. Stripe activation shows Complete, all checkout pages were checked in Safari, and successful-payment customer email receipts are enabled. See [PAYMENTS.md](PAYMENTS.md) for verified links, testing, and manual payment reconciliation. No payment webhook or automatic paid-status update is installed; the organizer must verify payments in Stripe before marking entries paid, reserved, or confirmed for training.

## Artwork

The owner-supplied logo, banner, and event flyers are used throughout the site. The individual player photograph remains on the team page and in the gallery, with the supplied group photo blended into the opening page. Assets are optimized WebP copies; original Photos Library files are unchanged. See [ASSETS.md](ASSETS.md).

## Run locally

No dependencies or build step:

```sh
python3 -m http.server 4173 --bind 127.0.0.1
```

Open `http://127.0.0.1:4173/`. Hash routes work on GitHub Pages without rewrites.

## Content updates

Edit `site-data.js` for tournament information, `games`, `roster`, `updates`, `gallery`, `partners`, social links, and public contact details.

- Games: `{id, date, division, home, away, homeScore, awayScore, status, venue, tournament}`. Status is `scheduled`, `live`, or `final`; exact game timestamps include a timezone.
- Roster: `{name, number, position, photo}`. Photo can be a relative path, HTTPS URL, or `null`.
- Gallery: `{src, alt, caption, credit}`.
- Updates: `{title, date, category, excerpt, url}`. Internal links can use `#/rip-city`.
- Partners: `{name, logo, url}`. Add only confirmed partners.
- Tournament resources: `{title, url, type}` in `tournament.downloads`.

Results and team records are based on manually maintained game data. There is no live score feed. The all-day tournament calendar event covers March 27 only; the March 28 training is described separately. Early-bird pricing changes after February 1 in the event’s Eastern time zone.

## Site files

- `index.html` — navigation, metadata, footer, photo viewer
- `app.js` — pages, routes, filters, photo viewer, calendar download
- `registration.js` — team-entry form, draft/review state, and verified delivery handler
- `stripe-checkout.js` — validated Stripe links and checkout selection from confirmed registration receipts
- `styles.css` — original site styling
- `event.css` — supplied artwork, legible type, responsive registration styling
- `site-data.js` — owner-editable content
- `assets/` — supplied artwork and self-hosted font

GitHub Pages publishes `main` from `/`. `CNAME` contains `www.mavinrippers.com`; both the root and www DNS records point to `blacksheepbetting.github.io`, and GitHub handles the canonical redirect. Preserve Google Workspace MX, SPF, DKIM, and verification records when updating web DNS. Remaining organizer content includes event rules, game information, and balance deadlines. Retire the early-bird Stripe link after its cutoff. Re-test registration delivery after changing its receiver, destination, or public domain.
