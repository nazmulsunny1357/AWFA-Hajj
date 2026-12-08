# Hostinger-এ Node.js Web App হিসেবে ডেপ্লয়

এই অ্যাপটি Node.js সার্ভার হিসেবে চলে। Docker, Vercel-নির্দিষ্ট ফিচার বা static export লাগবে না। Hostinger-এর Node.js Web App-এ GitHub repository যুক্ত করে নিচের ধাপগুলো অনুসরণ করুন।

## ১. ডেপ্লয়ের আগে প্রস্তুতি

1. GitHub-এ repository-র সর্বশেষ কাজের commit push করুন।
2. MongoDB Atlas-এ একটি database ও database user তৈরি করুন। ব্যবহারকারীর জন্য শক্তিশালী password দিন এবং connection string-এ password-এর বিশেষ অক্ষর URL-encode করুন।
3. production-এর জন্য আলাদা, দীর্ঘ ও অনন্য `JWT_SECRET` তৈরি করুন। কমপক্ষে ৩২ অক্ষরের random secret ব্যবহার করুন।
4. `SITE_URL` হিসেবে যে public domain ব্যবহার করবেন, সেটি ঠিক করুন—যেমন `https://example.com`। এখানে trailing slash দরকার নেই।

## ২. Hostinger Web App তৈরি

1. Hostinger hPanel-এ **Websites** থেকে **Add website / Node.js Web App** নির্বাচন করুন। অপশনগুলোর নাম hPanel সংস্করণভেদে সামান্য ভিন্ন হতে পারে।
2. **GitHub** source বেছে নিয়ে GitHub account অনুমোদন করুন, `nazmulsunny1357/AWFA-Hajj` repository এবং deploy করার branch নির্বাচন করুন।
3. Application root হিসেবে repository root (`.`) নির্বাচন করুন।
4. Node.js version হিসেবে **20 বা 22** নির্বাচন করুন।
5. npm install command `npm ci`, build command `npm run build`, এবং start command `npm start` দিন। `package.json`-এ `build` ও `start` ইতিমধ্যে `next build` এবং `next start` হিসেবে নির্ধারিত।
6. Hostinger-এর build/deploy নির্দেশনা অনুসরণ করুন। `npm start` Hostinger সরবরাহ করা `PORT` environment variable-এ listen করে; `PORT` নিজে নির্ধারণ বা `.env`-এ যোগ করবেন না।

## ৩. Environment variables সেট করা

Web App-এর environment variables/settings-এ নিচের মানগুলো দিন। Secret-গুলো GitHub-এ বা repository-র `.env` ফাইলে রাখবেন না। পরিবর্তনের পর অ্যাপ rebuild/redeploy করুন।

| Variable                       | মান                                                           |
| ------------------------------ | ------------------------------------------------------------- |
| `MONGODB_URI`                  | Atlas-এর `mongodb+srv://` connection string                   |
| `JWT_SECRET`                   | অনন্য production secret, কমপক্ষে ৩২ অক্ষর                        |
| `ADMIN_NAME`                   | প্রাথমিক admin-এর নাম; `npm run create-admin` চালালে ব্যবহৃত হবে |
| `ADMIN_EMAIL`                  | প্রাথমিক admin-এর email                                        |
| `ADMIN_PASSWORD`               | শক্তিশালী admin password, কমপক্ষে ১২ অক্ষর                       |
| `SITE_URL`                     | public origin, যেমন `https://example.com`                     |
| `NEXT_PUBLIC_PLAUSIBLE_DOMAIN` | ঐচ্ছিক; analytics না চাইলে ফাঁকা রাখুন                           |
| `CLOUDINARY_CLOUD_NAME`        | ঐচ্ছিক; Cloudinary image upload ব্যবহার করলে দিন                |
| `CLOUDINARY_API_KEY`           | ঐচ্ছিক; Cloudinary image upload ব্যবহার করলে দিন                |
| `CLOUDINARY_API_SECRET`        | ঐচ্ছিক secret; Cloudinary image upload ব্যবহার করলে দিন         |
| `CLOUDINARY_UPLOAD_PRESET`     | ঐচ্ছিক; Cloudinary-তে কনফিগার করা signed preset                |
| `RESEND_API_KEY`               | ঐচ্ছিক; inquiry email পাঠাতে Resend API key                    |
| `RESEND_FROM_EMAIL`            | ঐচ্ছিক; Resend-এ যাচাইকৃত sender email                          |
| `ADMIN_NOTIFY_EMAIL`           | ঐচ্ছিক; inquiry notification পাওয়ার email                      |

`RESEND_*` এবং `ADMIN_NOTIFY_EMAIL` একসাথে কনফিগার না করলে inquiry notification email যাবে না। Cloudinary upload ব্যবহার না করলে সংশ্লিষ্ট মানগুলো ফাঁকা রাখুন। `NODE_ENV` Hostinger/Next.js production runtime দ্বারা নির্ধারিত হবে।

## ৪. MongoDB Atlas IP allow-list

1. Hostinger hPanel-এ Web App/server-এর outbound IP address খুঁজে নিন। IP কোথায় দেখানো হয় তা hosting plan ও hPanel সংস্করণভেদে আলাদা হতে পারে; না পেলে Hostinger Support-এর কাছ থেকে outbound IP নিশ্চিত করুন।
2. MongoDB Atlas-এ **Network Access / IP Access List** খুলুন।
3. Hostinger-এর outbound IPv4 address-টি allow-list-এ যোগ করুন এবং প্রয়োজন হলে একাধিক address আলাদাভাবে যোগ করুন।
4. `0.0.0.0/0` (যেকোনো IP থেকে প্রবেশ) স্থায়ীভাবে ব্যবহার করবেন না। Atlas database user-কে প্রয়োজনের অতিরিক্ত privilege দেবেন না।
5. Web App-এ `MONGODB_URI` সংরক্ষণ করে deployment পুনরায় চালান।

## ৫. Domain ও SSL

1. hPanel-এর Web App domain settings-এ custom domain যুক্ত করুন।
2. নির্দেশিত DNS record-গুলো domain-এর DNS provider-এ সেট করুন। DNS propagation সম্পন্ন হলে hPanel-এ domain verified/connected হয়েছে কি না দেখুন।
3. Web App variables-এ `SITE_URL`-কে ঠিক সেই public HTTPS origin-এ সেট করুন, যেমন `https://example.com`; `www` ব্যবহার করলে সেটিও একইভাবে নির্ধারণ করুন।
4. hPanel থেকে domain-এর জন্য SSL certificate সক্রিয় করুন। Certificate issued/active হওয়ার পর `https://` দিয়ে সাইট খুলে দেখুন এবং HTTP থেকে HTTPS-এ redirect হচ্ছে কি না যাচাই করুন।
5. `SITE_URL` বদলালে নতুন মানসহ production build/redeploy করুন, যাতে canonical URL, sitemap ও metadata সঠিক domain ব্যবহার করে।

## ৬. Smoke-test checklist

- [ ] Hostinger deployment সফল এবং Web App running দেখায়।
- [ ] Custom domain-এ HTTPS দিয়ে homepage খোলে; browser-এ certificate error নেই।
- [ ] `/robots.txt` খোলে এবং sitemap-এর URL সঠিক domain-এ নির্দেশ করে।
- [ ] `/sitemap.xml`-এর absolute URL `SITE_URL`-এর domain ব্যবহার করে।
- [ ] `/api/health`-এ `{ "status": "ok" }` আসে; database connectivity ব্যর্থ হলে deployment log ও Atlas allow-list পরীক্ষা করুন।
- [ ] Inquiry form-এর validation ও submission পরীক্ষা করুন; production database-এ test submission তৈরি হবে তা মাথায় রাখুন।
- [ ] `/admin/login` থেকে admin login পরীক্ষা করুন এবং অননুমোদিত ব্যবহারকারীর প্রবেশ বন্ধ আছে কি না যাচাই করুন।
- [ ] Cloudinary কনফিগার করা থাকলে admin interface থেকে ছবি upload করে দেখুন; Resend কনফিগার করা থাকলে test inquiry notification email যাচাই করুন।

> Smoke test শেষ হলে তৈরি করা test inquiry মুছে ফেলুন। Admin page-এ জনসাধারণের navigation থেকে কোনো link নেই; `/admin` URL দিয়ে সরাসরি login করুন।
