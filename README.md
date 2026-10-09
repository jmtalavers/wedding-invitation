# Beverly Ann & Jorge Michael — Wedding Invitation

A mobile-first editorial wedding invitation built with Next.js App Router, strict TypeScript, Tailwind CSS, Motion, Lucide, React Hook Form, Zod, and Supabase. The public page works without external credentials; personalized invitations and RSVP management require the Supabase setup below.

## Run locally

Requires Node.js 22+ and npm.

```sh
npm ci
npm run dev
```

Open http://localhost:3000. In Windows PowerShell, use `npm.cmd` if script execution policy blocks `npm.ps1`. Google fonts are downloaded by Next.js during the first build and then self-hosted by the application.

## Personalize the wedding

Edit **`src/config/wedding.ts`**. All names, initials, dates, timezone, venues, map links, story text, entourage, dress guidance, palette, gallery, questions, coordinator contact, optional gifts, and music are configured there. These are **fictional sample details**. Confirm every venue and address before sending invitations.

- Replace the seven sample photographs in `public/images` with licensed personal photography. Venue pictures illustrate the design; they do not document the named venues. See `public/images/CREDITS.md`.
- Dates include `+08:00`; countdowns, metadata, and calendars use the configured Asia/Manila date. Keep the ceremony time, reception time, start/end date, and deadline consistent when changing them.
- Gift information is hidden until `gifts.enabled` is set to `true`. Optional cash instructions and a QR image are supported.
- `public/music/quiet-promise.wav` is an original synthesized, CC0 ambient phrase. Replace it with a recording you have permission to use. No music plays before a user interaction. The floating control remembers the preference in the tab and pauses when the document is hidden.
- The envelope opens into the photographic hero. Visitors can also navigate directly to the details. Reduced motion and no-JavaScript reading are supported; interactive RSVP requires JavaScript.

## Connect Supabase

1. Create a Supabase project. Run `supabase/migrations/202610090001_wedding.sql` once using the SQL editor, or apply it with your configured Supabase CLI migration workflow.
2. Copy `.env.example` to `.env.local` and enter the project URL, anon key, service-role key, site URL, and comma-separated `ADMIN_EMAILS`. Never put the service-role key in a `NEXT_PUBLIC_` variable.
3. Create your admin user through Supabase Auth. Verify its email and set a strong password. Add that exact verified email to `ADMIN_EMAILS`. An ordinary Supabase account is not enough to gain access. Disable public signups if they are unnecessary for your project.
4. Restart Next.js and open `/admin/login`. Sign in, create invitations, and copy each personal link when it appears. Share links privately; possession of a link authorizes that invitation's response.
5. Test a personal link in a separate browser session, submit an RSVP, update it, and verify the result in `/admin/rsvp` and the CSV export.

Only a SHA-256 hash of each cryptographically random 32-byte token is stored. Plaintext links are shown at creation or replacement, and cannot be retrieved later. **Replacing a link immediately invalidates the old link.** Disabling an invitation blocks both opening and submitting it. Existing replies remain visible to admins.

For optional sample records in a **development-only** Supabase project, add `ALLOW_SAMPLE_SEED=true` to `.env.local` and run:

```sh
npm run seed
```

The script inserts two clearly named sample invitations and prints their private links. Treat that output as sensitive. Each seed run adds new records; it never deletes existing data.

## RSVP and admin behavior

- `/` is public and explains how to find a personal invitation. It does not accept unlinked RSVPs.
- `/invite/[token]` resolves one active invitation and exposes only its guest name, allowance, and existing reply. Invalid or expired links show a recovery message. Service credentials missing at startup produce a setup-aware unavailable screen.
- `/api/rsvp` validates JSON with Zod, checks same-origin requests, limits request size, applies shared database rate limiting, and calls a service-only PostgreSQL function. That function locks the invitation, checks activation/expiry, enforces the configured deadline and seat allowance, and atomically upserts one response per invitation. Declines store zero attendees.
- `/admin/rsvp` and every admin API independently verify the Supabase user using `getUser()` and a server-only email allowlist. Management supports guest search, response filters, totals, CSV export, invitation creation/replacement, seat allowances, and enabling/disabling links. The list is paginated internally so exports are not truncated at Supabase's default row limit.
- Database RLS is enabled on every private table with no public read/write policies. `anon` and `authenticated` cannot read tables or invoke the service functions. All data operations use the server-only service-role client after route authorization.
- The database rate limiter permits 20 RSVP attempts or 8 login attempts per minute per trusted edge IP. On Vercel, it uses the edge-overwritten `x-vercel-forwarded-for` header. Outside Vercel, all requests intentionally share a conservative local bucket; configure a trusted proxy identity before deploying elsewhere.
- CSV values are escaped and guarded against spreadsheet formula injection. Personal and admin pages are excluded from indexing. Metadata never contains guest names. Referrer policy is `no-referrer`; private responses are not cached. Do not add third-party analytics that capture private invitation URLs.

## Verification

```sh
npm run typecheck
npm run lint
npm test
npm run build
```

`npm test` runs 17 checks. The SQL suite uses real embedded PostgreSQL via PGlite and executes the actual migration. It verifies invalid/expired/disabled tokens, seat limits, deadline enforcement, duplicate upserts, declines, allowance edits, shared rate limits, RLS, and denied public access. Additional tests cover Zod validation, token generation/hashing, admin authorization rules, Manila countdown math, and CSV escaping.

With the development server running and Google Chrome installed:

```sh
npm run test:browser
```

The browser suite covers the seven requested widths (320, 375, 390, 430, 768, 1024, and 1440), overflow, envelope opening, reduced motion, FAQs, keyboard lightbox navigation, music, public RSVP guidance, unauthorized admin/export requests, calendar dates, and private-page metadata. `node scripts/preview.mjs` saves desktop/mobile screenshots in the ignored `.tmp-preview` folder.

**External verification still required:** no live Supabase project or deployment credentials were supplied. Local PostgreSQL and browser tests do not verify your project's Auth configuration, network access, or deployed Vercel integration. Before sharing, complete step 5 above and test failed sign-ins, a declined response, deadline rejection, a disabled link, and reloading a saved response against your configured project.

The initial dependency audit reported five high-severity findings in the development-only Next.js ESLint → fast-glob → micromatch → braces chain. The suggested automated fix downgrades Next.js lint tooling across major versions, so it has not been applied blindly. Re-run `npm audit` when upgrading the toolchain; runtime dependencies are separate from this development-tool finding.

## Deploy to Vercel

1. Import the repository into Vercel as a Next.js project.
2. Set the five environment variables from `.env.example`. Set `NEXT_PUBLIC_SITE_URL` to the final HTTPS domain (no trailing slash), and use the matching Supabase project credentials.
3. Confirm the SQL migration has been applied and the verified admin user is allowlisted. Set the Supabase Auth site URL to your final domain.
4. Deploy with `npm run build`. Check the public page, `/opengraph-image`, calendar download, login, real RSVP flow, and export on the deployed domain.
5. Replace sample content and photography, confirm the wedding details, then create and share the real invitation links.

No deployment is performed automatically and no Supabase resources are created by this repository.

## Structure

```text
app/                       Next.js pages, private routes, API handlers, metadata
src/components/wedding/    Server-rendered sections and interactive islands
src/components/admin/      Private management interface
src/config/wedding.ts      Central wedding configuration
src/lib/                   Server authorization, Supabase, validation and utilities
src/types/                 Shared safe presentation types
supabase/migrations/       Tables, RLS, atomic RSVP and rate-limit functions
tests/                     Validation, PostgreSQL and browser tests
scripts/                   Development seed, screenshot and original music scripts
public/                    Local sample photography and licensed audio
```

The existing root `app/` directory is retained to avoid conflicting Next.js app roots. Shared application code lives under `src/`.
