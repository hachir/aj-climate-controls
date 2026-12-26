# EME Mechanical

Customer website for EME Mechanical, an HVAC controls and building automation company in
West Haven, Utah. Built with Vinext, React, TypeScript, Cloudflare D1 and Drizzle.

## Features

- Homepage with services, how a job runs, company story, equipment photos and field tools
- Service request form that saves each request to the `service_requests` table in D1
  and gives the customer a reference number (AJE-0001) and an email-copy link
- Free HVAC field tools and calculators for technicians under `/tools`
- Dark steel and safety-orange design using the Archivo variable font
- Responsive desktop, tablet and mobile layouts with a mobile menu
- English Chat for Help on every page, with request, service, contact and tool guidance

Company details and copy live in `lib/site-content.ts`. Request validation is shared by
the form and the API in `lib/service-request.ts`.

### Request emails

Each saved request is also emailed to EME Mechanical through [Resend](https://resend.com).
The email's Reply-To is the customer, so replying answers them directly. Set these
on the Worker in the Cloudflare dashboard (Workers & Pages > aj-climate-controls >
Settings > Variables and Secrets):

| Name | Type | Value |
| --- | --- | --- |
| `RESEND_API_KEY` | Secret | API key from resend.com (required) |
| `NOTIFY_EMAIL` | Text | Who receives requests. Defaults to `aj@emeutah.com` |
| `EMAIL_FROM` | Text | Sender, e.g. `EME Mechanical Website <requests@emeutah.com>`, once emeutah.com is verified in Resend |

Until a domain is verified, Resend's test sender `onboarding@resend.dev` is used, and it
can only email the address the Resend account was created with. If the key is missing
or Resend fails, the request is still saved and the error is logged
(`service request email not sent`) in the Worker's logs. Code: `lib/request-notification.ts`.

### Service request admin page

Staff manage requests at `/admin`: every request from the form, newest first, with a
status (New, Contacted, Scheduled, Done), private notes and a CSV download.

The page is protected by one password kept in the Worker secret `ADMIN_PASSWORD`
(at least 12 characters). Set it in Cloudflare: Workers & Pages > aj-climate-controls >
Settings > Variables and Secrets > Add > type **Secret**. It is never stored in this
repository or the database. Signing in sets a signed cookie for 14 days; changing the
password signs everyone out. After 8 wrong passwords from one address, sign-in pauses
for 15 minutes. For local development put the password in `.dev.vars` (ignored by git).

### Reading service requests

Requests are stored in D1. To list the newest ones:

```bash
npx wrangler d1 execute aj-climate-controls-db --remote \
  --command "SELECT id, created_at, name, email, phone, service, urgency, location, message FROM service_requests ORDER BY id DESC LIMIT 20"
```

## Chat for Help

The floating **Chat for Help** button opens a keyboard-accessible guided helper.
It offers prewritten English answers, links to existing HVAC tools and homepage
sections, and a support email link to `aj@emeutah.com`. It is **not AI, live
support, equipment diagnostics, or an emergency service**. It does not operate
equipment, create work orders, schedule bookings, or send email on the visitor's
behalf. The email link opens the visitor's own mail application.

The helper requires no API key, backend endpoint, or new dependency. Chat text
stays in React page memory (the latest 20 exchanges), survives closing/reopening
the panel, and is removed by **Clear chat** or a full page refresh. It is not
saved in browser storage or sent to a server by this feature. The input is capped
at 300 characters and rendered as escaped text. Messages should not contain
passwords or sensitive site information.

Replies and matching live in `lib/help-chat.ts`; contact details are shared with
the footer through `lib/support.ts`. The dialog uses the existing accessible
dialog component, with focus management, Escape to close, mobile layout, dark
mode, and reduced-motion support.

## Run locally

```bash
npm install
npm run dev
```

Open the local address shown in the terminal.

## Production build

```bash
npm run build
```

## Deploy to Cloudflare

The site can be hosted on your own Cloudflare account with Workers Builds, so
every push to `main` deploys automatically.

1. In **Workers & Pages**, import this GitHub repository with the project name
   `aj-climate-controls` (it must match the Worker name in `vite.config.ts`).
2. Set the build command to `npm run build` and the deploy command to
   `npm run deploy`.

The D1 database `aj-climate-controls-db` already exists, and its id is set in
`vite.config.ts`. Workers Builds sets `WORKERS_CI=1`, which makes the build use
it. To use another database, set the build variables `CLOUDFLARE_D1_DATABASE_ID`
and `CLOUDFLARE_D1_DATABASE_NAME`.

`npm run deploy` applies any new migrations from `drizzle/` to the remote
database, then deploys the Worker. A new database starts with the demonstration
dataset. Outside Workers Builds, the build uses the placeholder database exactly
as before, so ChatGPT Sites builds are unchanged.

## Validation

```bash
npm run typecheck
npm test
```

`typecheck` builds the Worker, generates Cloudflare runtime and D1 binding types
from `dist/server/wrangler.json`, and runs TypeScript with no emitted files.
Generated definitions stay in the ignored `.wrangler/` directory. Run this command
after a fresh checkout or changes to Worker bindings; standalone `tsc` needs those
definitions first. `npm test` builds the app and runs the calculator, diagnostic,
rendering, and production Worker checks.

## Database

The site uses the logical D1 binding `DB`. The schema is in `db/schema.ts` and migrations are in
`drizzle/`. The homepage writes only to `service_requests`; the older equipment, work order,
alarm and appointment tables from the retired operations dashboard are left in place.

## Main files

- `app/page.tsx` — customer homepage
- `app/api/service-requests/route.ts` — saves service requests
- `components/site/` — homepage header, equipment photos, request form and styles
- `app/globals.css` — shared theme and tools page styles
- `app/layout.tsx` — metadata and global layout
- `db/schema.ts` — database schema, including service requests
- `drizzle/` — database migrations
- `public/favicon.svg` — custom AJ brand icon
- `public/logo.svg` — full horizontal vector logo
- `public/logo-mark.svg` — compact vector brand mark
- `public/og-image.jpg` — 1200×630 link preview image for texts, email and social apps
  (set in `app/layout.tsx`; absolute URL built from `company.siteUrl` in `lib/site-content.ts`)

## HVAC tools

Open `/tools` from the site navigation for temperature split (cooling/heating),
superheat, subcooling, round/rectangular duct airflow, and thermal capacity conversions.
The calculators accept manual readings and work without the database.
Temperature and airflow unit changes convert the current readings. Each calculator has
an explicitly loaded example and a clear action; no readings are saved.

Superheat uses refrigerant dew temperature and subcooling uses bubble temperature,
entered from the appropriate pressure–temperature chart. Results retain their sign and
do not prescribe charging targets. Formula references are linked beside each calculator.

The **0–10 VDC Output Troubleshooting Tool** at `/tools/voltage-troubleshooter`
classifies a manual DC reading as low (0 to <2 V), mid-range (2 to <8 V), high
(8 to <10 V), full command (10 V), or out of range (<0 or >10 V). Every reading
above 10 V shows an explicit warning. Valid signals include a percentage of the
0–10 V span and context-specific controller, wiring, actuator and VFD checks.
These are display bands with no tolerance applied, assuming direct-acting 0–10 V;
verify equipment specifications for 2–10 V or reverse action. Voltage alone does
not establish actual position, speed or a failed component. Examples and clear
controls work in both display modes, and readings are not saved.

## Technology

- React
- TypeScript
- Vinext / Vite
- Lucide icons
- Cloudflare D1
- Drizzle ORM
- Recharts
- Cloudflare-compatible output
