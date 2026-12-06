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

## Available commands

| Command                | Description                                                              |
| ---------------------- | ------------------------------------------------------------------------ |
| `npm run dev`          | Start the development server                                             |
| `npm run build`        | Create a production build                                                |
| `npm start`            | Serve the production build                                               |
| `npm run lint`         | Run ESLint                                                               |
| `npm run typecheck`    | Check TypeScript types                                                   |
| `npm run seed`         | Add five inactive placeholder directors and two inactive sample packages |
| `npm run create-admin` | Create an admin using `ADMIN_NAME`, `ADMIN_EMAIL`, and `ADMIN_PASSWORD`  |
| `npm run format`       | Format project files with Prettier                                       |
| `npm run format:check` | Check formatting without changing files                                  |

The seed data is explicitly marked as sample-only, uses placeholder dates and
notes, and is inactive so it cannot be presented as verified travel information.
Set the three `ADMIN_*` values in `.env.local` before running `npm run
create-admin`. Use a unique password with at least 12 characters; only its
bcrypt hash is stored.

## Admin authentication

- `POST /api/admin/login` accepts an email and password and sets a secure,
  HTTP-only, same-site session cookie that expires after 12 hours.
- `POST /api/admin/logout` clears the session cookie.
- `GET /api/admin/me` returns the authenticated admin profile.
- Login attempts are limited to five per IP address per 15-minute window.
- Unauthenticated requests to `/admin/*` are redirected to `/admin/login`;
  admin pages are marked `noindex, nofollow`.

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
