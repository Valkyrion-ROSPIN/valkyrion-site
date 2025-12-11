# Valkyrion OPS
Operational intelligence platform built with Next.js 15, TypeScript, Tailwind, shadcn/ui, Cesium, TanStack Query, and Prisma.

## Prerequisites
- Node.js 18.18+ and npm
- (Optional) Cesium Ion token for globe imagery/terrain
- (Optional) Mapbox token if you plan to enable the entity map view

## Quick Start (Dev)
1) Install deps
   ```bash
   npm install
   ```
2) Environment (`.env`):
   ```bash
   DATABASE_URL="file:./prisma/dev.db"
   NEXTAUTH_SECRET="dev-secret"
   NEXTAUTH_URL="http://localhost:3000"
   NEXT_PUBLIC_API_URL="/api"
   # Optional
   # NEXT_PUBLIC_CESIUM_ION_TOKEN=your_token
   # NEXT_PUBLIC_MAPBOX_TOKEN=your_token
   ```
3) Database (SQLite for local dev):
   ```bash
   npx prisma db push
   npm run db:seed
   ```
4) Run dev (copies Cesium assets automatically):
   ```bash
   npm run dev
   ```
5) Sign in at `/login` (demo creds):
   - `admin@valkyrion.ops` / `Admin123!`
   - `commander.east@valkyrion.ops` / `Commander123!`
   - `analyst.bs@valkyrion.ops` / `Analyst123!`
   - `viewer.demo@valkyrion.ops` / `Viewer123!`

## Scripts
- `npm run dev` — copy Cesium assets then start Next dev server
- `npm run build` — copy assets then build
- `npm start` — start production build
- `npm run lint` — lint with Next config
- `npm run type-check` — TypeScript only
- `npm run db:seed` — seed Prisma database (SQLite default)

## Cesium / Map Notes
- Cesium assets are copied from `node_modules` to `public/Cesium` by `npm run dev`/`npm run build`.
- Set `NEXT_PUBLIC_CESIUM_ION_TOKEN` for high-quality terrain/imagery; otherwise OSM fallback is used.
- Mapbox token is only needed if you enable the Mapbox-based entity map placeholder.

## Auth
- NextAuth credentials provider with demo users (works without DB).
- When `DATABASE_URL` is set and Prisma is migrated/seeded, real users are loaded from the DB.

## Styling & UX
- Follow `STYLING_GUIDE.md` for the Valkyrion military HUD aesthetic.
- Tailwind utilities and custom classes are defined in `app/globals.css` and `tailwind.config.ts`.

## Data Model (key bits)
- Prisma schema lives in `prisma/schema.prisma`; SQLite by default.
- Imagery/detection models: `ImageryTile`, `Detection`, `DetectionChange` (linkable to `Alert`).

## Troubleshooting
- Missing globe surface: set a valid `NEXT_PUBLIC_CESIUM_ION_TOKEN` or ensure `public/Cesium` exists.
- Auth redirects to login: ensure cookies are set and `.env` has `NEXTAUTH_SECRET`.
- API returns empty data: run migrations + seed (`npx prisma db push && npm run db:seed`).
