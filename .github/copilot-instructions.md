Project: AWFA Hajj Kafela, Bengali Hajj/Umrah agency site (Dhaka).
Single Next.js app (App Router, TypeScript, Tailwind, Framer Motion).
Backend = route handlers in app/api. DB = MongoDB Atlas via Mongoose.
All UI text Bengali.
Rules:

- No AI/LLM anywhere. The chat is a rule-based FAQ assistant.
- Never invent prices, dates, ratings or religious rulings.
- Validate every input with Zod on the server; never trust the client.
- Secrets only via process.env; keep .env.example updated; never
  commit .env.
- Mongoose connection must be cached on globalThis for Next.js.
- Route handlers that use bcrypt/mongoose: export const runtime =
  "nodejs". Middleware (edge) must use "jose" for JWT, not jsonwebtoken.
- Every route handler: try/catch, correct status codes, no stack
  traces or internal details in responses.
- Security: CSP and security headers, rate limits, body size limits,
  bcryptjs, httpOnly+secure+sameSite cookies.
- Admin lives at /admin. NEVER link to it from the public UI; noindex
  on all /admin pages.
- Do NOT modify the Services section (2x2 card grid).
- Server components should call services directly, not fetch own API.
- Typed code, no any, small modules.
- After each task list changed files and how to test.
  Contacts: phone 01558153916, licence 0816, Aftabnagar, Dhaka.
  Design system (must match the approved v0 prototype):
- Colors: emerald #0B3D2E, night #06140F, gold #C9A24B, ivory
  #F7F3E8, jade #1F6B52. Dark and ivory sections alternate.
- Fonts: Noto Serif Bengali (headlines), Hind Siliguri (body),
  via next/font. Body >= 16px, touch targets >= 48px.
- 8-point-star pattern at 5-8% opacity, soft gold glow, glass cards
  with thin gold border, rounded-2xl, max content width 1200px.
- Motion: reveal = fade + rise 24px with stagger, easing
  cubic-bezier(0.22, 1, 0.36, 1), 400-800ms. Animate only
  transform and opacity. Respect prefers-reduced-motion. Max ~30
  particles on mobile. Lazy-load media.
- Never redesign or "improve" existing visuals. Copy from the
  prototype folder when it exists.
