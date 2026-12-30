# EXODUS International — Cloudflare repair
The existing GitHub upload flattened the original folders. This deployment adapts that exact layout without removing any catalogue entries or original files.

## Build and deploy
- Production Worker name: `exodus-international`
- Public origin: `https://exodus-international.exodus-trade.workers.dev`
- Set the Workers Builds build command to `npm run build` (or leave empty because Wrangler has its own build command).
- Deploy command: `npx wrangler deploy`
- Root directory: repository root.
- From Node 22.13+ (tested using Node 24), run `npm test` for a local mock/simulation of D1 and both OAuth providers. No live provider secrets are used in the tests.

The build puts only the public asset allowlist and the original image files into `dist/public`, and makes a separate Worker module. The Worker is not served as a static file. Existing external supplier previews may still be unavailable if remote hosts block hotlinking; verify commercial photo permissions independently.

## Connect D1
In the existing Cloudflare account, create/select a D1 database named `exodus-international` on the Free plan. **Do not create a second Worker.** Copy the database ID from the D1 dashboard and uncomment the D1 binding configuration in `wrangler.toml`, using the real ID. Because SQL is flattened, apply the three scripts in the D1 console in order: `0000_records.sql`, `0001_shipment_indexes.sql`, `0002_oauth.sql`. They are additive and use IF NOT EXISTS. Do not apply `001_records.sql`, which is for Supabase. Redeploy. Verify `/api/health` and test quote creation and tracking with synthetic data.

## Google OAuth
Use Web application; origin `https://exodus-international.exodus-trade.workers.dev`; redirect URI `https://exodus-international.exodus-trade.workers.dev/auth/google/callback`. Add your own Google account as a test user until publishing the OAuth consent app. Rotate any previously exposed secret.

## GitHub OAuth app
Homepage `https://exodus-international.exodus-trade.workers.dev`; authorization callback URL `https://exodus-international.exodus-trade.workers.dev/auth/github/callback`.

## Runtime credentials
In the existing Worker Settings > Variables and Secrets, configure:
- GOOGLE_CLIENT_ID (text)
- GOOGLE_CLIENT_SECRET (secret)
- GITHUB_CLIENT_ID (text)
- GITHUB_CLIENT_SECRET (secret)
- ADMIN_EMAIL (optional secret, verified email of authorized owner only; omit until you decide)

Never commit actual secret values. The Account navigation links appear when their respective ID, secret, and D1 binding are present. Login uses expiring single-use OAuth states, PKCE, verified provider email, expiring hashed server-side session identifiers and Secure HttpOnly SameSite=Lax cookies. Admin access denies unauthenticated requests and ignores untrusted caller identity headers. Live OAuth cannot be validated until actual credentials and exact callback URLs are configured.


## Release updates
See [RELEASE_GUIDE.md](RELEASE_GUIDE.md) for the verified order lifecycle migration, customer acceptance checks and safe URL cutover.

## Payment links and customer receipts (migration 0004)
Before deploying this release, run the three additive CREATE statements in `0004_payment_receipts.sql` on the existing D1 database. Existing orders and sessions remain untouched. Verify the `order_invoices` and `order_receipts` tables exist. Run `npm test` before publishing.

EXODUS is based in Pakistan. The payment panel supports **approved hosted checkout links** and **business bank transfer with a separately confirmed invoice**. No card data, CVV, PIN, OTP, merchant secrets or unverified bank details are collected or stored. Card payments are not live until a merchant is approved and the production checkout host is configured.

1. Apply for a merchant account with a Pakistan-supported provider (e.g. Safepay, https://getsafepay.pk/payment-links). Use the company's genuine registration, ownership/identity and business bank details; confirm permitted product categories, currencies, export buyers, refund/chargeback requirements and fees with the provider. Start with sandbox and follow its onboarding process. Never share credentials in GitHub.
2. When approved, open the merchant dashboard > Invoices > Quick Links (Safepay). Create one fixed-total, expiring link per confirmed order, in a currency supported by the merchant. Include the EXD order reference in the provider's notes. Copy the actual production checkout link. Avoid reusable open-amount links and deactivate obsolete links at the provider before changing an invoice.
3. Cloudflare > Workers & Pages > exodus-international > Settings > Variables and Secrets > Add > Text. Set `PAYMENT_LINK_HOSTS` to the exact, provider-verified **production** hostname from the link (no protocol, slash, path, wildcard or test host). Separate multiple approved hosts with commas. Do not use arbitrary domains or allowlist sandbox hosts on production. Save/deploy. No payment API keys are needed for this manual link workflow.
4. Sign in as the authorized EXODUS admin. Open Admin desk, review order, set Awaiting confirmation. Under Payment & invoice enter amount (decimal), currency, method Provider-hosted checkout, provider name and copied HTTPS link. Save invoice. For bank transfer, select bank transfer, leave link blank, and share the official invoice and confirmed business bank instructions privately.
5. Customer signs in with the same verified order email > My account > View tracking, payment & receipt. They see the invoice and, when available, the approved checkout link; payment takes place on the provider's own page. A checkout click/return cannot verify payment.
6. In the real merchant dashboard/bank, verify the correct order reference, **full amount and currency** and completed payment/settlement. In Admin desk select Payment verified, enter the provider transaction or bank reference and tick the evidence checkbox. A settlement reference cannot be reused on another invoice. The invoice locks and the payable link is removed from the customer panel. Then continue the existing order lifecycle.
7. After dispatch, a signed-in order owner can confirm package receipt with good condition or report an issue with notes. The customer confirmation, timestamp and verified account email are recorded separately from courier status. The admin sees that record; it does not automatically claim courier delivery or override an issue. The confirmation is one-time; corrections are handled through the trade desk.

No automatic payment notifications/webhook, refunds, partial payments, or direct gateway API integration have been enabled. Confirm all orders and settlements manually until those are separately integrated and tested.
