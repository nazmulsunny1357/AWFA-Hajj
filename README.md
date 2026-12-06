# AWFA Hajj Kafela

The project starter is built with Next.js App Router, TypeScript, Tailwind CSS,
ESLint, and Prettier. No product features have been added yet.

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

3. Update `.env.local` with your MongoDB connection string and required application
   settings (`JWT_SECRET`, `ADMIN_EMAIL`, `ADMIN_PASSWORD`, `SITE_URL`, and
   `NODE_ENV`). Generate a secret with:

   ```powershell
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

4. Start the development server:

   ```powershell
   npm run dev
   ```

   Open [http://localhost:3000](http://localhost:3000).

## Available commands

| Command                | Description                             |
| ---------------------- | --------------------------------------- |
| `npm run dev`          | Start the development server            |
| `npm run build`        | Create a production build               |
| `npm start`            | Serve the production build              |
| `npm run lint`         | Run ESLint                              |
| `npm run typecheck`    | Check TypeScript types                  |
| `npm run format`       | Format project files with Prettier      |
| `npm run format:check` | Check formatting without changing files |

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
