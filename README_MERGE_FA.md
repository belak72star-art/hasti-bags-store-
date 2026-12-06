# HASTI BAGS — merged source package

## Active application
The active root application is based on the latest uploaded archive: `ابدیت قرمز.zip` (Next.js + React + TypeScript + PostgreSQL + Drizzle ORM). It remains in the repository root.

## Preserved source material
- `reference/previous-nextjs-source/`: the earlier full Next.js project, preserved intact rather than copied over conflicting active paths. It includes additional account and admin routes/features.
- `reference/base44-export-assets/`: Base44 page-export asset bundle, retained as reference material; it is not treated as an executable Next.js source tree.
- `reference/HASTI_BAGS_All_Sent_Code.txt`: consolidated code text previously supplied.
- `reference/HASTI_BAGS_Project_Summary.md`: project structure and source notes.
- `public/product-gallery/`: product images extracted from the supplied product-image archive.

## Merge policy and important limitation
The latest archive and previous Next.js archive have 16 same-path files. Those files were **not** blindly combined because their database schemas, auth, storefront routes, and components may not be compatible. The latest archive is the active app; the entire earlier source is retained under `reference/previous-nextjs-source/` so no earlier code is lost. This is a safe consolidated source package, not a claim that every old feature has already been ported into the active app.

## Environment variables used by active source
ADMIN_PASSWORD, DATABASE_URL, NODE_ENV, SESSION_SECRET

A starter `.env.example` is included. Set real values in `.env.local`; do not publish credentials.

## Run locally
1. Install Node.js LTS.
2. Copy `.env.example` to `.env.local` and set `DATABASE_URL`, `ADMIN_PASSWORD`, and `SESSION_SECRET`.
3. Install dependencies with `npm install`.
4. Apply the Drizzle schema/migrations and seed data according to the project setup.
5. Run `npm run dev`.

## Checks not performed
This package has been assembled and file inventories checked. A full `npm install`, PostgreSQL connection, migration, production build, payment-gateway test, and deployment test have not been run in this environment. Do not treat the site as production-ready until those checks pass.

## Source comparison
- Latest archive files: 58
- Previous Next.js archive files: 80
- Same-path files requiring manual reconciliation: 16
- Previous-only files preserved in legacy snapshot: 64
- Latest-only files in active app: 42
