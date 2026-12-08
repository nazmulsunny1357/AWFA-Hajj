# AWFA Hajj Kafela

The project is built with Next.js App Router, TypeScript, Tailwind CSS, ESLint,
and Prettier. It includes admin authentication and public inquiry submission.

## Requirements

- Node.js 20.9 or later
- npm
- MongoDB for application work that uses the database

## Setup on Windows (PowerShell)

1. Install dependencies:

   ```powershell
   npm install
   ```

2. Create a local environment file:

   ```powershell
   Copy-Item .env.example .env.local
   ```

3. Update `.env.local` with your local MongoDB connection string, a unique
   `JWT_SECRET`, and `ADMIN_NAME` when creating an admin account. Generate a
   secret with:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

4. Start the development server:

   ```powershell
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Homepage media

Place the homepage media files in `public/`: `tawaf.mp4` for the muted,
looping hero background, `tawaf-poster.jpg` as its fallback poster, and
`talbiyah.mp3` for the tap-to-play audio button. The media is skipped when
reduced motion or Save-Data is enabled; audio pauses when the hero leaves view.

## Available commands

| Command                | Description                                                               |
| ---------------------- | ------------------------------------------------------------------------- |
| `npm run dev`          | Start the development server                                              |
| `npm run build`        | Create a production build                                                 |
| `npm start`            | Serve the production build                                                |
| `npm run lint`         | Run ESLint                                                                |
| `npm run typecheck`    | Check TypeScript types                                                    |
| `npm test`             | Run Vitest tests (route tests use mocks and require no external services) |
| `npm run seed`         | Add inactive sample travel records and seed verified chat FAQs            |
| `npm run create-admin` | Create an admin using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`   |
| `npm run format`       | Format project files with Prettier                                        |
| `npm run format:check` | Check formatting without changing files                                   |

The seed data is explicitly marked as sample-only, uses placeholder dates and
notes, and is inactive so it cannot be presented as verified travel information.
The rule-based chat FAQ seed uses only the agency's known contact, address, and
license details; current packages and guides are always loaded from active
database records. `GET /api/chat/menu` provides category question chips and
`POST /api/chat/ask` accepts `{ "text": "..." }` (maximum 200 characters).
Unmatched questions are recorded for review, and chat questions are limited to
30 per IP per 10-minute window.
Set the three `ADMIN_*` values in `.env.local` before running `npm run
create-admin`. Use a unique password with at least 12 characters; only its
bcrypt hash is stored.

To receive an email for new inquiries, configure `RESEND_API_KEY`,
`RESEND_FROM_EMAIL`, and `ADMIN_NOTIFY_EMAIL` in `.env.local`. Inquiry
submissions are saved even when the notification email cannot be sent.
Set `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` to enable privacy-friendly Plausible
analytics events; leave it blank to disable analytics. No cookies are used.

## Admin authentication

- `POST /api/admin/login` accepts an email and password and sets a secure,
  HTTP-only, same-site session cookie that expires after 12 hours.
- `POST /api/admin/logout` clears the session cookie.
- `GET /api/admin/me` returns the authenticated admin profile.
- Login attempts are limited to five per IP address per 15-minute window.
- Unauthenticated requests to `/admin/*` are redirected to `/admin/login`;
  admin pages are marked `noindex, nofollow`.
- The private admin interface at `/admin` includes inquiry search and filters,
  status and internal-note updates, phone/WhatsApp actions, CSV export,
  dashboard totals, and create/edit/delete screens for packages, guides,
  members, gallery items, FAQs, settings, and chat FAQs. Unanswered chat
  questions can be turned into active chat FAQs after an administrator enters
  an answer. `robots.txt` disallows `/admin`; no public navigation points to it.
- Admin APIs verify the session cookie again inside every route handler.
- `GET /api/admin/inquiries` supports `search`, `status`, `guide`, `package`,
  `source`, `page`, and `pageSize` query parameters. `PATCH
/api/admin/inquiries` updates an inquiry using `{ "id", "status", "notes" }`;
  `GET /api/admin/inquiries/export` downloads the matching filtered results as
  CSV. `GET /api/admin/dashboard` returns inquiry counts for today and this
  week, grouped by status and guide.
- `GET` and `POST /api/admin/{packages,guides,members,gallery,faqs,settings,chat-faqs,unanswered-questions}`
  list and create records. `GET`, `PATCH`, and `DELETE
/api/admin/{resource}/{id}` read, update, and delete records. Collection
  requests accept `page` and `pageSize` (maximum 100). All create and update
  payloads are validated on the server.
- `POST /api/admin/upload-signature` returns a short-lived signed Cloudinary
  upload configuration for JPEG, PNG, and WebP files up to 5 MiB. Configure
  `CLOUDINARY_CLOUD_NAME`, `CLOUDINARY_API_KEY`, `CLOUDINARY_API_SECRET`, and
  `CLOUDINARY_UPLOAD_PRESET`. The named Cloudinary preset must be signed and
  enforce a 5 MiB maximum file size and the `jpg`, `png`, and `webp` formats;
  the endpoint also validates the submitted MIME type and size before signing.

## Project structure

| Path          | Purpose                              |
| ------------- | ------------------------------------ |
| `app/`        | Next.js App Router pages and layouts |
| `lib/`        | Shared utilities                     |
| `models/`     | Database models                      |
| `validators/` | Input validation schemas             |
| `services/`   | Application services                 |
| `data/`       | Static and seed data                 |
| `scripts/`    | Project maintenance scripts          |

Never commit `.env.local` or other environment files containing secrets.
