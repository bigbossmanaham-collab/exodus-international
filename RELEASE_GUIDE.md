# EXODUS International — 2026-12-30 release
The existing project is a Cloudflare Worker with D1, plain JavaScript and OAuth (Google/GitHub); Firebase is optional for email/password. No hosting migration is required.

## Website changes
- Text-only Knowledge centre with separate first-aid, Pakistani recipes/spice and women’s sportswear articles.
- Women & Girls within Sports, six sourcing collections with detail/specification and prefilled wholesale quote routes.
- Five Trade Insights article categories with dated authoritative links, an illustrative route explorer, and the existing landed-cost calculator. No live estimates or demand figures are fabricated.
- Existing 400 catalogue records and photos stay intact.
- Existing authenticated customer history and guest reference/email tracking show actual event history and current shipment data. Order submissions are not confirmed purchases.
- Admin-managed progression: Request received → Awaiting confirmation → Payment verified (or written terms verified) → Confirmed → Processing → Dispatched → In transit → Delivered. An admin explicitly verifies evidence for payment, confirmation, dispatch and delivery; the worker rejects unauthorized or skipped transitions. Closing an order is a separate terminal action. Existing legacy records retain their recorded statuses and are not retroactively assumed paid.
- Alerts are shown in the customer portal on refresh; outbound email and carrier automation are not activated. Obtain company-approved mail/courier credentials and verify recipient consent before connecting these services.

## Required database migration
Use Cloudflare dashboard → Storage & databases → D1 → exodus-international → Console.
Make a backup/export or note a Time Travel recovery point before applying changes.
Apply the five ALTER TABLE statements from `0003_order_lifecycle.sql` once. This adds tracking number, carrier tracking URL and dispatch date. Before migration, existing customer history and submissions are still usable; the worker declines structured dispatch updates with a clear setup error. Do not reset, drop or recreate the database. If any column already exists, check PRAGMA table_info(records) and PRAGMA table_info(shipment_updates) and apply only missing columns.
This migration is for the live D1 backend, not an unconfigured Supabase adapter. A future Supabase migration would require equivalent schema and RPC support.

## Deployment
1. In Cloudflare → Workers & Pages → exodus-international → Builds, confirm the Git integration is connected to this repository and the production branch is main. Build: npm run build; deploy: npx wrangler deploy.
2. Apply the D1 migration above and deploy the current main commit. Keep the existing D1 binding, OAuth secrets and ADMIN_EMAIL. Do not expose credentials to GitHub or the browser.
3. Visit /api/health (expect service EXODUS, status ok, catalogueEntries 400).
4. Test logged-in and guest enquiry, authorized admin status change, and tracking with synthetic order data. Test Google/GitHub login and email/password if configured. No real payment is processed.
5. Check the Knowledge, Women & Girls and Trade Insights routes on desktop and mobile.

## Cleaner free URL (no personal username)
The existing Worker is exodus-international; BigBossManaham is the Cloudflare account-wide workers.dev subdomain, not a GitHub repository name. Renaming the Worker or repository alone cannot remove it.
- Free option: Cloudflare → Workers & Pages → Your subdomain → Change. Suggested label: exodus-trade (availability unverified). Result: https://exodus-international.exodus-trade.workers.dev.
- **This affects every Worker in the account.** Check other public URLs and get approval before changing it. A business-owned Cloudflare account is preferable if other projects rely on the personal subdomain; move only after planning D1 data migration and secret reconfiguration.
- Change `SITE_ORIGIN` in wrangler.toml to the actual new HTTPS origin (no trailing slash); update the deployed variable as well, then redeploy. Do not edit the D1 database ID.
- GitHub OAuth settings → application → Homepage URL = actual new origin; Authorization callback URL = actual new origin + /auth/github/callback. Update the Google OAuth web client's authorized JavaScript origin and redirect URI ending /auth/google/callback. If Firebase password auth is enabled, add the new hostname to its authorized domains. Test all providers after the cutover. Cookies are host-specific: users must sign in again. Never commit provider secrets.
- If the company already owns a domain, add it in Cloudflare → Worker → Settings → Domains & Routes → Add → Custom Domain, then perform the same SITE_ORIGIN and OAuth updates. A new .com registration is normally paid; do not assume one exists or purchase it without approval.

Reference: https://developers.cloudflare.com/workers/configuration/routing/workers-dev/
