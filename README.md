# Relixa Logistics

A static, server-rendered-at-build-time lead-generation website for the existing Relixa Vercel project. Pages work as independent documents. Browser modules add planning tools, dashboard filters and contact interactions. Two Node functions handle enquiries and email retries.

## Start

Use a current Node 22 or 24 LTS runtime and npm. Run `npm ci` and `npm run dev`. Open http://127.0.0.1:4173/. Rebuild after source changes. Local development works with empty provider settings and clearly reports unavailable submission.

## Project map

| Location | Purpose |
| --- | --- |
| src/content.mjs, src/photos.mjs | Service, industry, tool and photography configurations |
| src/layout.mjs, src/build.mjs, src/features.mjs | Shared document, navigation, static routes and forms |
| public | Styles and browser modules copied into the deployment |
| dist | Original website and source assets. The new build copies the logo, brief downloader and licensed photo collection only |
| api, server, db | Vercel handlers, server-side provider code and private database schema |
| build | Generated deployment output |
| tests, screenshots | Regression suite and representative viewport captures |

Run `npm test` for calculation and API contracts. With the local server running, run `npx playwright-core install chromium` then `npm run test:browser`. An existing Chromium executable can be selected with `CHROME_PATH`. Browser tests expect a local unconfigured deployment and use synthetic customer details.

See [deployment instructions](DEPLOYMENT.md), [implementation plan](IMPLEMENTATION_PLAN.md), [tracker](TASKS.md), [actual test results](TEST_REPORT.md), [photography register](IMAGE_SOURCES.md) and [change history](CHANGELOG.md).
