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
Contacts: phone 01732548837, licence 0816, Aftabnagar, Dhaka.