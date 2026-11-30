# Staging verification

Test environment on 30 November 2026: local Node server serving the production-format static build and Vercel-compatible functions, Brave Chromium 158 through Playwright, isolated PostgreSQL cluster in /tmp. Provider contract tests used controlled fakes. The original staging response was fetched successfully and matched the initial dist/index.html byte for byte.

| Case | Expected | Observed | Status |
| --- | --- | --- | --- |
| Phase 1 route and copy gate | Six service and six industry documents and no prospect list | Build produced 21 initial documents. Route counts and homepage text check succeeded | Pass |
| Final static build | Every configured document generated | npm run build produced 25 routes, sitemap and robots | Pass |
| Calculation tests | Correct rent inclusion, markup, annualisation, shift allocation, absenteeism and pallet rounding | Known examples and zero/invalid input boundaries passed. A brittle floating-point test was corrected to compare currency to two decimals | Pass |
| Form and API contracts | Reject invalid data, cross-origin POST and file requests. Provide durable reference only after acceptance | Six Node test groups passed across calculator and API suites, including simulated provider responses and protected retry route | Pass |
| Database schema and deduplication | Replaying a request returns the same reference and creates one record | Applied SQL to an isolated PostgreSQL instance. Two identical calls produced one lead and two outbox rows | Pass |
| Database authorisation and outbox | Anonymous role cannot read pending messages. Marking sales sent leaves customer pending | Checked effective function privilege, outbox count and per-email limit in PostgreSQL | Pass |
| Route coverage and rendering | Pages fit 360, 390, 768, 1024, 1440 and 1920 px | Playwright visited 25 pages at each width, checked h1, overflow, loaded images and noindex | Pass |
| Internal URLs and SEO | Working navigation, assets, unique title and description | Crawled same-origin hrefs, fragment targets and page assets. Unique metadata for 25 routes | Pass |
| Navigation and keyboard | Open appropriate mobile menu or desktop dropdown, dismiss by keyboard | Tested disclosure, Escape and focus navigation at all six widths | Pass |
| Dashboard | Site and date selectors update actual UI figures | Both filters changed the displayed dataset | Pass |
| Calculator-to-enquiry | Validate, reset, recalculate and carry volunteered inputs and attribution | Browser verified calculation output, prefill, campaign, source page and optional sharing | Pass |
| Enquiry validation and failure | Invalid form stays open. Missing settings cannot display success | Required field check and real unconfigured endpoint returned development feedback | Pass |
| Enquiry success UI | Display the returned reference and record a conversion | Browser intercepted provider-backed success for a synthetic enquiry and checked confirmation | Pass, simulated |
| Offline brief and contact | Download brief and preserve approved contact | Browser downloaded text brief. Source WhatsApp number retained. No external message sent | Pass |
| RFQ disabled state | No upload before private storage configuration | Browser file control disabled and multipart API request rejected | Pass |
| Live storage, file scanning, progress, staff downloads and RFQ conversion | Private verified end-to-end workflow | Requires private upload implementation, approved storage and scanner | Blocked |
| Live email and lead receipt | Deliver to two controlled actual inboxes and inspect private record | Local database tested and email adapter simulated. Provider account settings unavailable | Blocked |
| Accessibility | Accessible names, contrast and keyboard controls | axe-core WCAG 2 A/AA, 2.1 AA and 2.2 AA rules on nine representative pages at 390 and 1440 px with zero detected violations | Pass for automated scope |
| Visual records | Desktop and mobile captures of major flows | 18 screenshots in screenshots/. Test instrumentation injects axe through browser evaluation to preserve the site's CSP | Pass |
| Console and broken assets | No unexpected console errors or failed resources | Browser suite checks app exceptions, console errors and failed resource responses excluding the intentional failed submission | Pass |
| Dependency and source review | Review dependencies, secrets, route protections and sensitive response caching | npm audit and npm audit --omit=dev returned zero known advisories. Checked source and build for common secret patterns. Reviewed service-role boundaries, no-store responses, origin and payload checks, generated templates and headers | Pass within reviewed scope |
| Lighthouse mobile homepage | Performance ≥90, accessibility ≥95, best practices ≥95, LCP ≤2.5 s, CLS ≤0.1 | First performance run was 83 with LCP 4.3 s. Limited mobile image candidates then measured 99 / 100 / 100, LCP 2.1 s and CLS 0 | Pass, local lab |
| Lighthouse staging SEO | Search metadata present with indexing disabled | Score 69. Crawlability audit fails intentionally with staging robots and noindex | Below numerical target |
| Field INP, real-device assistive technology and production SEO | Confirm after authorised launch | No production field dataset or commercial domain in use | Pending |

No pre-existing lint, typecheck, test scripts or TypeScript configuration existed. Local automated coverage does not establish full WCAG conformance or site-wide performance scores. Verify live provider integrations, deployment protection and final-domain indexing before commercial launch.

## Hosted preview

Vercel reported a successful Preview deployment for review commit e9aba6b on the existing relixa project. The branch preview responded with HTTP 302 and Vercel Authentication. Hosted application-level smoke tests require a signed-in reviewer or deployment-protection access. Explicit production indexing and the preview override were also checked in separate renderer processes without publishing a production build. [Branch preview](https://relixa-git-relixa-staging-review-nkashyap21s-projects.vercel.app/) · [Vercel deployment](https://vercel.com/nkashyap21s-projects/relixa/GeVEvHXCFFGy8V1tfAgQRH9rLWVP)
