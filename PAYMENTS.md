# Rip City Stripe checkout

Stripe belongs to **Phantom Rippers Hockey**. The website stays on GitHub Pages; Stripe hosts the card checkout. No Stripe secret or restricted API key is stored in the website or repository.

## Current state

Live payment collection is enabled as of **December 5, 2026** (`payments.enabled: true`, `mode: 'live'`). The live Phantom Rippers Hockey account shows **Activate Payments — Complete**. All three active live checkout pages were verified in Safari at the correct USD prices, quantity 1, with team-name collection. Successful-payment customer email receipts were enabled and verified after reloading the Stripe settings page. No real charge or payout has been tested.

| Option | USD | Live payment link |
| --- | ---: | --- |
| Non-refundable team reservation | $100 | https://buy.stripe.com/14A8wPaMw2ticE3grn1Fe01 |
| Full early-bird team entry | $675 | https://buy.stripe.com/4gM9ATbQA9VK5bBb731Fe02 |
| Full regular team entry | $750 | https://buy.stripe.com/14AfZhbQA0la47xgrn1Fe00 |
| Open training (adjustable quantity, per person) | $50/person | https://buy.stripe.com/8x29AT9Isc3S7jJb731Fe04 |

The March 28 training link accepts one or more attendees (quantity 1–99) and collects the customer’s full name. The website collects signup details first, then adds the signup reference and selected quantity to the hosted checkout URL.

The user confirmed that the $100 reservation is credited toward the total entry fee. It is not an additional charge. The remaining-balance due date and whether a reservation locks early-bird pricing still need organizer confirmation; neither is promised by the website.

## Registration and payment flow

1. The representative completes and reviews the existing team registration.
2. The Google receiver saves the entry, emails Ashton, and returns the saved entry rate and selected amount with the matching registration reference.
3. Only a confirmed receipt can produce a checkout button. Invalid amounts, missing receipt fields, or mismatched references cannot create one.
4. The website selects the $100, $675, or $750 link using the saved receipt, and appends its opaque `client_reference_id`. No contact details are added to the URL. Each Stripe link also requires a team-name field.
5. Stripe collects payment and displays its own confirmation. The website does not infer payment success from a click or return URL.

**Payment reconciliation is manual in this version.** The Google tracker initially says **Not collected**, and no webhook updates it automatically. Ashton must confirm the successful amount, currency, team name, and registration reference in Stripe before marking a registration paid or reserved. Include the Stripe payment ID when recording that confirmation. Pending, failed, or test payments are not paid registrations. Payment Links are reusable, so also check for duplicate payments.

The website computes a new registration's early-bird eligibility in Eastern time, and the receiver stores its own rate. A reusable Stripe link does not enforce that eligibility itself: an old $675 link can be shared. The organizer must deactivate the early-bird Stripe link after the February 1 cutoff and coordinate any outstanding registration payments. Agree on remaining-balance deadlines and how old links are retired, or replace this first integration with server-created Checkout Sessions and verified webhook updates for automatic enforcement. Do not promise automatic team admission or rate enforcement with this link-based version.

## Verified sandbox test

On December 4, 2026, a local Safari preview completed registration **STRIPE SANDBOX TEST - NOT A TEAM ENTRY**. The updated Google receiver returned a valid $100 reservation receipt. The resulting checkout used registration reference `b623d421-6dd5-44dc-ae77-aaf5fff36b6d`.

Stripe's public test card completed a $100 sandbox payment. The dashboard showed **Succeeded**, the expected team name, the reservation product, and the matching reference in the `checkout.session.completed` event. No real money moved. The checkout card was inspected in Safari at desktop and 390 × 844 mobile widths, with no clipping in the amount, button, or reference.

## Live operating notes

- Checkout uses Stripe-hosted pages; the static website has no access to card details.
- The $100 reservation is non-refundable and credited toward entry. Do not promise an unconfirmed remaining-balance deadline or an early-bird rate lock for a reservation.
- Keep the one-off USD prices, quantity 1, required team name, and reservation wording. Do not add taxes, fees, or paid Stripe add-ons without an organizer decision.
- The registration notification and Google tracker remain independent of payment. Check Stripe's successful payment, amount, team name, and registration reference before marking an entry paid or reserved.
- Retire the $675 live link after the early-bird cutoff; reusable links cannot enforce deadlines by themselves.
- Only the owner can complete an actual live-charge test if desired. The checkout handoff and previous sandbox test do not verify settlement or bank payouts.

To pause payment collection, set `payments.enabled` to `false`. The verified registration email form continues to work independently.

Primary references: [Stripe Payment Links](https://docs.stripe.com/payment-links/create), [registration references](https://docs.stripe.com/payment-links/url-parameters), [payment confirmation](https://docs.stripe.com/checkout/fulfillment.md?ui=full-page).
