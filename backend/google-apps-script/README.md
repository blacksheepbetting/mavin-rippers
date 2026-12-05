# Registration email delivery

Destination: **ashton@mavinrippers.com**. Install this handler in the organizer-owned Google account. Keep the registration sheet private; only the submission endpoint is public.

## Active deployment

Version 1 was deployed in Ashton's Google Workspace account on December 4, 2026, executing as Ashton and accepting public submissions. The matching `/exec` URL is configured in `site-data.js`. The private tracker was initialized from the bound script editor.

Version 2 was deployed at 9:56 PM Eastern on December 4 to return the saved entry rate and selected amount in successful receipts and clarify the $100 reservation credit in organizer emails. It retains the existing endpoint, access permissions, tracker, and unpaid status.

A complete Safari form test succeeded at 9:33 PM Eastern on December 4: the website accepted a matching JSON receipt, the clearly labeled connection-test notification arrived in Ashton's inbox, and the private tracker saved the same registration reference with email status `Sent`. The test entry is labeled **SITE CONNECTION TEST - NOT A TEAM ENTRY**. It is not an actual registration or payment.

## Deploy

1. Open the private registration tracker in Ashton's account and choose **Extensions → Apps Script**.
2. Replace the starter `Code.gs` with this folder's `Code.gs`. Name the project **Rip City Team Registrations**.
3. Review the requested Google authorization. The script needs spreadsheet editing and email sending. It uses `MailApp`, which does not read the inbox. `openById` requires Google's spreadsheet scope even though this code opens only the configured tracker.
4. Run `enableRegistration` once from the bound editor. This stores the parent sheet ID, adds the tracker headers, and opens the receiver. Re-running it preserves existing entries.
5. Deploy as a **Web app**, executing as Ashton, accessible to **Anyone**, so team representatives do not need a Google login. Review and approve this publication before deploying.
6. Copy the deployment's HTTPS `/exec` URL into `registration.endpoint` in `site-data.js`. Keep `provider: 'google-apps-script'`.
7. Test a clearly labeled synthetic entry from a local preview with collection enabled locally. Confirm the browser receives the matching submission reference, the private sheet contains the entry with `Sent` notification status, and the notification arrives in Ashton's inbox. Only then publish with `registration.enabled: true`.

To stop accepting entries, set the script property `REGISTRATION_OPEN` to `false` and disable registration in the website configuration.

## Behavior

- The website sends JSON as `text/plain;charset=utf-8` to avoid an unsupported browser preflight. It requires a readable JSON receipt with the exact submission ID. There is no `no-cors` or email-draft success fallback.
- Successful new and duplicate receipts return the saved `listedEntryFee` and `selectedPaymentAmount`, `currency: 'USD'`, and `paymentStatus: 'not_collected'`. These fields select a prepared Stripe checkout; they never confirm payment.
- The receiver validates the team/contact fields, allowed divisions, payment choice, and required non-refundable reservation acknowledgment. It calculates $675/$750 entry pricing itself using the February 1, 2027 cutoff in New York time. Client-supplied prices or recipient addresses are ignored.
- Only Ashton receives the notification. The validated contact email becomes reply-to. Training interest is not a booking; payment is always recorded as **Not collected**.
- Entries are saved before the notification is attempted. A failed notification returns failure and keeps the row marked `Pending`. Retrying the same unchanged request reuses its row; a completed request returns its existing receipt without another notification. Google email acceptance does not guarantee inbox placement, so verify the inbox during setup.
- A honeypot, input limits, spreadsheet formula protection, serialized writes, and a per-contact limit of five new entries per 15 minutes reduce accidental duplicates and simple spam. This is a public receiver; these controls are not a CAPTCHA or authenticated access control.
- The health response exposes no entries, email addresses, or sheet IDs. The receiver provides no endpoint to read registrations.
- Stripe Payment Links are prepared separately in sandbox mode; live payment collection is disabled. This receiver has no payment webhook and does not change payment status after checkout. See [payment setup](../../PAYMENTS.md). A registration receipt does not confirm a paid or reserved spot.

## Tests

`receiver.test.mjs` runs the production handler with mocked Google services. It tests fixed notification routing, validation, spreadsheet injection prevention, pricing, rate limits, closed registration, duplicate requests, and notification failure/retry. No real mail is sent by these tests.

Google references: [Web apps](https://developers.google.com/apps-script/guides/web), [MailApp](https://developers.google.com/apps-script/reference/mail/mail-app), [SpreadsheetApp](https://developers.google.com/apps-script/reference/spreadsheet/spreadsheet-app), [container-bound script restrictions](https://developers.google.com/apps-script/guides/bound).
