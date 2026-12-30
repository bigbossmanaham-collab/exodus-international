# EXODUS International — Cloudflare repair
The existing GitHub upload flattened the original folders. This deployment adapts that exact layout without removing any catalogue entries or original files.

## Build and deploy
- Production Worker name: `exodus-international`
- Public origin: `https://exodus-international.bigbossmanaham.workers.dev`
- Set the Workers Builds build command to `npm run build` (or leave empty because Wrangler has its own build command).
- Deploy command: `npx wrangler deploy`
- Root directory: repository root.
- From Node 22.13+ (tested using Node 24), run `npm test` for a local mock/simulation of D1 and both OAuth providers. No live provider secrets are used in the tests.

The build puts only the public asset allowlist and the original image files into `dist/public`, and makes a separate Worker module. The Worker is not served as a static file. Existing external supplier previews may still be unavailable if remote hosts block hotlinking; verify commercial photo permissions independently.

## Connect D1
In the existing Cloudflare account, create/select a D1 database named `exodus-international` on the Free plan. **Do not create a second Worker.** Copy the database ID from the D1 dashboard and uncomment the D1 binding configuration in `wrangler.toml`, using the real ID. Because SQL is flattened, apply the three scripts in the D1 console in order: `0000_records.sql`, `0001_shipment_indexes.sql`, `0002_oauth.sql`. They are additive and use IF NOT EXISTS. Do not apply `001_records.sql`, which is for Supabase. Redeploy. Verify `/api/health` and test quote creation and tracking with synthetic data.

## Google OAuth
Use Web application; origin `https://exodus-international.bigbossmanaham.workers.dev`; redirect URI `https://exodus-international.bigbossmanaham.workers.dev/auth/google/callback`. Add your own Google account as a test user until publishing the OAuth consent app. Rotate any previously exposed secret.

## GitHub OAuth app
Homepage `https://exodus-international.bigbossmanaham.workers.dev`; authorization callback URL `https://exodus-international.bigbossmanaham.workers.dev/auth/github/callback`.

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
