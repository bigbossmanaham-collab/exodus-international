# EXODUS International — cinematic global trade platform

A combined, data-backed experience from the supplied EXODUS and Trinity designs. All 400 catalogue entries have individual detail pages, 400 distinct primary real-photo references, and a shared cinematic product journey.

## Open on your computer (Windows, macOS or Linux)

1. Install Node.js 22.13 or newer (Node 24 LTS recommended).
2. Extract this ZIP. Open a terminal in the extracted EXODUS folder.
3. Run `npm start`.
4. Open **http://localhost:3000** in Chrome, Edge or Firefox.

No third-party package installation is required. The server serves the website AND API. Do not double-click index.html: it needs the local server. Local requests persist in `.local/exodus.sqlite` (created automatically; not shipped). The site requires an internet connection for external source previews. Locally cached licensed or original images work offline.

For a local admin desk, copy `.env.example` to `.env` and set ADMIN_TOKEN to a strong random string of at least 24 characters. Restart the server, open http://localhost:3000/#admin and enter that token. This is a **local-only** login, separate from hosted identity. Do not use a real password or commit this token. An example random token generator: `node -e "console.log(require('crypto').randomBytes(32).toString('hex'))"`.

## Backend architecture

- **Live hosted site:** persistent Cloudflare D1 database, prepared SQL parameters, validated request submissions, per-IP hashed rate limits, same-origin write protection, private tracking with a random reference plus email, authenticated administrator checks, shipment event log, and atomic D1 shipment updates.
- **Local ZIP:** persistent SQLite using the same SQL migrations and API. The local server binds only to loopback, strips untrusted hosting identity headers, and requires the developer-defined admin token for administrative requests.
- **Catalogue:** public paginated search/filter and single-item endpoints using the same authoritative 400-record dataset at build time.
- **Supabase:** supported server-side REST adapter and PostgreSQL migrations; activation requires your own Supabase project URL and server-only service role credential. It is not automatically created or connected to an unverified account.

### API

| Endpoint | Purpose | Access |
|---|---|---|
| GET /api/health | Confirm database connectivity and entry count | Public |
| GET /api/catalogue?division=spices&q=cardamom&page=1&limit=18 | Filtered and paginated catalogue | Public |
| GET /api/catalogue/:id | Single catalogue item | Public |
| POST /api/requests | Submit quote, order enquiry or partnership request | Validated, rate-limited |
| POST /api/track | Retrieve shipment history | Matching reference and contact email |
| GET /api/admin/records | View business requests | Authorized admin only |
| PATCH /api/admin/records/:reference | Update fulfillment and log an event | Authorized admin only |

Order submissions are enquiries, not payments or guaranteed inventory. No unverified partner, certification, customs tariff, automatic carrier, live pricing or inventory availability claims are made.

## Connect your own Supabase project

1. In your own Supabase SQL editor, apply `supabase/001_records.sql` and then `supabase/002_shipment_transaction.sql`.
2. Configure `SUPABASE_URL` and `SUPABASE_SERVICE_ROLE_KEY` as server-side secrets. Never put the service-role key in the browser or commit it.
3. For production, migrate existing D1 customer records and shipment history before switching. D1 still supplies rate limiting. Verify health and test an authorized shipment update in a test environment.
4. Hosted admin uses trusted authenticated hosting identity and `ADMIN_EMAIL`. Restrict that email to authorized EXODUS staff. Supabase RLS blocks anonymous and authenticated direct table access; the server role performs authenticated, validated operations. Shipment writes are performed through one atomic database RPC.

## Product motion and photos

All detail pages share a scroll-driven, 3-act photographic scene: card-to-hero flight, title separation, story word flips, product-plane dimensional showcase tilt, dimensional word tunnel, orbiting characteristics, animated related-product arc, and designed quote sections. Reduced-motion visitors receive readable static scenes. Photography is a flat real-life reference, not a fabricated 3D mesh or generated video. A product's image moves as the same visual object through its story; it is not assigned to any other product.

The audit (`catalogue/photo-audit.json`) records each primary photo, source and license. Wikimedia Commons credits are displayed when available. Externally linked supplier/source previews have not been licensed for unrestricted commercial use; verify permission and replace with your own supplier-approved photographs before commercial launch. Product variants, supplier stock and specifications must be verified. Some photos represent a relevant pattern, collection or sporting activity rather than an exact SKU. External servers may restrict hotlinking or change their URLs.

## Test

`npm run build`, `npm test`, `npm run test:catalogue`, `npm run audit:photos`

These check backend validation and access controls, request persistence, shipment history, catalogue API, unique photo references and local content hashes, and the story markup of all 400 entries.
