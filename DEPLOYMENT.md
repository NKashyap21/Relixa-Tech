# Deployment and operating guide

## Local development and preview

Use Node 22 or 24 LTS. Run `npm ci`, `npm run build`, then `node src/dev.mjs`. The local server serves the generated build and the same enquiry handlers on port 4173. To use private local test settings, copy .env.example to .env.local, set its permissions for the operator only and run `node --env-file=.env.local src/dev.mjs`. Build-time public settings require `node --env-file=.env.local src/build.mjs`. Production builds require no npm runtime packages.

In the existing Relixa Vercel project, use repository root, framework Other, build command `npm run build` and output directory `build`. Remove any project-level override still pointing at dist. A review branch linked through Git produces a Preview deployment. Alternatively, a signed-in project owner can link this checkout to the existing project and run `vercel deploy` for Preview. Confirm preview access, nested routes, headers, photos, robots and GET /api/enquiry. Check deployment protection if reviewers see the Vercel sign-in screen.

## Environment settings

| Variable | Scope and value |
| --- | --- |
| SITE_URL | Optional public build-time base URL for canonical links and sitemap. Defaults to https://www.relixa.in, the verified primary domain |
| ENABLE_INDEXING | Production is indexable by default on the commercial HTTPS origin. Set false to disable indexing. Preview deployments remain noindex |
| ANALYTICS_ID | Optional GA4 G- measurement ID. Empty disables provider loading. Use a separate staging property for acceptance |
| SUPABASE_URL | Server-side URL of the environment-specific project |
| SUPABASE_SERVICE_ROLE_KEY | Server-only service role key. Restrict project membership and rotate keys through Vercel |
| RATE_LIMIT_SECRET | Stable high-entropy server secret for keyed fingerprints, email and address hashes |
| RESEND_API_KEY | Server-only sending key for the verified sender domain |
| EMAIL_FROM | Verified sender for customer receipts and project notifications to info@relixa.in |
| CRON_SECRET | Random server secret for the protected notification retry endpoint |

Keep Preview and Production credentials separate. Never add an environment file to Git. The capability endpoint exposes two booleans. It reports the presence of settings. Confirm provider connectivity with a synthetic, consented acceptance submission to controlled test inboxes.

## Database and lead management

Use an isolated Supabase PostgreSQL project per environment. Execute db/schema.sql once as project owner after confirming the target. It creates the relixa_private schema, enquiry and outbox tables with row-level security, and three public RPCs executable by service_role. Keep relixa_private out of exposed API schemas. The browser has no database client or read endpoint.

A successful receipt requires a committed enquiry and both notification jobs. Request UUIDs deduplicate retries. A transaction serialises limits of five accepted enquiries per address and three per email per hour. The enquiry stores the database timestamp, consent version, status and validated project data. Authorised operators can use Supabase Studio to review status and search by the UUID following RLX-. Grant named staff restricted access, enforce MFA, agree retention periods and test restore/deletion procedures before launch. Records can transition through new, contacted, qualified and closed.

## Notifications

Verify the sending domain with Resend and use a mocked email provider during local acceptance tests. The customer receives a reference, and the sales recipient receives a reference for private lookup. Each delivery role has a unique provider idempotency key. Failures leave a pending outbox record. Configure an authenticated scheduler every 15 minutes to GET /api/notifications with Authorization Bearer CRON_SECRET. Vercel Pro supports a cron entry with path /api/notifications and schedule */15 * * * * in vercel.json after the plan and release are approved. Preview requires its own scheduler or authorised manual replay. Monitor unsent rows daily. Records older than 23 hours require manual reconciliation against provider delivery records before resend to avoid duplicate email outside the provider idempotency window.

## RFQ documents

The enquiry supports an RFQ handover request. The file control stays disabled, and the API rejects multipart requests. No file data or public document URLs are accepted. Secure attachment intake still requires implementation and acceptance with an approved storage account. Provision a private bucket with anonymous reads, writes and listing denied. Issue short-lived scoped upload grants to generated object keys. Enforce 10 MB on the storage service, validate PDF, DOCX, XLSX and CSV contents server-side, quarantine before malware scanning, and verify ownership before attaching a clean object to a lead. Use short-lived download grants only for authenticated authorised staff. Test cross-user access, signature/type mismatch, expiry, oversized files, progress, error states and retention cleanup. Record an RFQ conversion only after the server confirms acceptance.

## Analytics, SEO and release acceptance

GA events cover quote clicks, contact and WhatsApp clicks, calculator use, calculator-to-enquiry navigation, service engagement and confirmed lead submissions. Capture only event names and clean page paths. In the GA property disable enhanced form measurement, user-provided data collection and automatic outbound URL capture. Approve the analytics consent configuration before enabling a measurement ID. RFQ upload events are pending secure upload acceptance. Staging sends noindex on HTML and disallows crawling in robots.txt. Verify the canonical origin, robots, sitemap and social previews after any domain change.

- Confirm approved branding, imagery, privacy and terms, contact ownership, calculator assumptions and service scope.
- Confirm target country, legal contact, retention, analytics consent decisions and domain ownership with Relixa.
- Apply schema, verify access roles and backup restore, test sales and customer delivery, duplicate retry and scheduler.
- Verify disabled RFQ communication or complete the private upload release and acceptance.
- Run unit, browser and Lighthouse checks on the final deployment. Check real-device and assistive-technology behavior, then collect field web vitals after launch.
- Obtain commercial launch approval before enabling indexing, promoting a deployment or changing DNS. Keep the preceding deployment available for rollback.

## Operating estimate

Assume one paid Vercel seat, low traffic, one production database and up to 50 leads per day with two transactional emails per lead. Vercel Pro starts at US$20/month. Supabase Free can serve a low-volume review environment but pauses inactive projects. Production Pro starts at US$25/month and includes backups. Resend Free includes 3,000 emails/month and 100/day. A typical production baseline is US$45/month before taxes, additional projects, usage or domain costs. Resend Pro would bring the baseline to US$65/month. Budget separately for private document scanning, extra storage and a custom domain after choosing providers. [Vercel pricing](https://vercel.com/pricing) · [Supabase pricing](https://supabase.com/pricing) · [Resend pricing](https://resend.com/pricing)

For maintenance, allow 4–8 hours/month at an assumed ₹1,250/hour, or ₹5,000–₹10,000/month. This covers updates, email and backup checks, regression runs and light content edits. Photography commissions, taxes and substantial new features require separate quotations.

## December review update

The current implementation adds an optional private PDF handover. Apply db/rfq.sql after the existing enquiry schema to the intended environment, then set ENABLE_PRIVATE_RFQ=true there to enable it. The existing rate limits, server validation, notification outbox and idempotency apply. Each PDF is limited to 2 MiB and committed atomically with its enquiry. Files are held in relixa_private.rfq_quarantine. Enquiry notifications contain the reference only. There is no public document URL. An authorised database operator must retrieve the bytes by reference in an isolated environment and scan the file before opening or sharing it. Agree retention and delete expired enquiries with their attached documents. Email handover remains available when the feature is disabled. This supersedes the earlier RFQ implementation notes.
