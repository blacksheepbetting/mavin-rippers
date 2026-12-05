# Rip City Stripe checkout

Stripe belongs to **Phantom Rippers Hockey**. The website stays on GitHub Pages; Stripe hosts the card checkout. No Stripe secret or restricted API key is stored in the website or repository.

## Current state

The integration is prepared and tested in the **Phantom Rippers Hockey sandbox**. Real payment collection remains disabled (`payments.enabled: false`) until Ashton finishes Stripe business verification, connects his payout bank account, and live payment links are configured.

| Option | USD | Sandbox payment link |
| --- | ---: | --- |
| Non-refundable team reservation | $100 | https://buy.stripe.com/test_eVqcN54kIa0s4oyaH0fjG00 |
| Full early-bird team entry | $675 | https://buy.stripe.com/test_eVq9ATg3q6OgbR08ySfjG01 |
| Full regular team entry | $750 | https://buy.stripe.com/test_fZu3cvaJ6fkM4oy16qfjG02 |

The user confirmed that the $100 reservation is credited toward the total entry fee. It is not an additional charge. The remaining-balance due date and whether a reservation locks early-bird pricing still need organizer confirmation; neither is promised by the website.

## Registration and payment flow

1. The representative completes and reviews the existing team registration.
2. The Google receiver saves the entry, emails Ashton, and returns the saved entry rate and selected amount with the matching registration reference.
3. Only a confirmed receipt can produce a checkout button. Invalid amounts, missing receipt fields, or mismatched references cannot create one.
4. The website selects the $100, $675, or $750 link using the saved receipt, and appends its opaque `client_reference_id`. No contact details are added to the URL. Each Stripe link also requires a team-name field.
5. Stripe collects payment and displays its own confirmation. The website does not infer payment success from a click or return URL.

**Payment reconciliation is manual in this version.** The Google tracker initially says **Not collected**, and no webhook updates it automatically. Ashton must confirm the successful amount, currency, team name, and registration reference in Stripe before marking a registration paid or reserved. Include the Stripe payment ID when recording that confirmation. Pending, failed, or test payments are not paid registrations. Payment Links are reusable, so also check for duplicate payments.

The website computes a new registration's early-bird eligibility in Eastern time, and the receiver stores its own rate. A reusable Stripe link does not enforce that eligibility itself: an old $675 link can be shared. Before opening live collection, agree on the payment deadline and how old links are retired, or replace this first integration with server-created Checkout Sessions and verified webhook updates for automatic enforcement. Do not promise automatic team admission or rate enforcement with this link-based version.

## Verified sandbox test

On December 4, 2026, a local Safari preview completed registration **STRIPE SANDBOX TEST - NOT A TEAM ENTRY**. The updated Google receiver returned a valid $100 reservation receipt. The resulting checkout used registration reference `b623d421-6dd5-44dc-ae77-aaf5fff36b6d`.

Stripe's public test card completed a $100 sandbox payment. The dashboard showed **Succeeded**, the expected team name, the reservation product, and the matching reference in the `checkout.session.completed` event. No real money moved. The checkout card was inspected in Safari at desktop and 390 × 844 mobile widths, with no clipping in the amount, button, or reference.

## Activate live collection

1. Ashton completes Stripe's owner/business and bank verification himself in the live account.
2. Confirm the refund/cancellation terms, remaining-balance due date, and early-bird reservation rules. Publish any customer-facing terms needed for the live checkout.
3. Create the matching **one-off** live products and links, in USD, quantity 1, with quantity adjustment off and required **Team name**. Keep the $100 credit and non-refundable wording. Do not enable an extra paid Stripe product or add taxes/fees without an agreed business decision.
4. Enable successful-payment customer receipts in the live Stripe account; the sandbox test did not send a customer receipt automatically. Configure organizer payment notifications as needed.
5. Put the real URLs in `payments.links.live`, set `mode: 'live'`, and enable payment collection only after confirming prices and checkout pages. Test links are rejected in live mode.
6. Verify the complete published registration-to-checkout handoff and the payment reconciliation process. An owner-authorized real charge, if needed, must be completed by the owner; sandbox tests do not verify bank payouts.

To pause payment collection, set `payments.enabled` to `false`. The verified registration email form continues to work independently.

Primary references: [Stripe Payment Links](https://docs.stripe.com/payment-links/create), [registration references](https://docs.stripe.com/payment-links/url-parameters), [payment confirmation](https://docs.stripe.com/checkout/fulfillment.md?ui=full-page).
