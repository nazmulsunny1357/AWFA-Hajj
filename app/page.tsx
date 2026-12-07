import ChatWidget from "@/components/chat-widget";
import HeroMedia from "@/components/hero-media";
import InquiryForm, { BookingTrigger } from "@/components/inquiry-form";
import JourneyTimeline from "@/components/journey-timeline";
import {
  getActiveFaqs,
  getActiveGalleryItems,
  getActiveGuides,
  getActivePackages,
  getPublicSiteSettings,
} from "@/services/public-content";

export const revalidate = 60;

function EmptyState({ text }: { text: string }) {
  return (
    <div className="rounded-2xl border border-dashed border-emerald-900/20 bg-emerald-50/40 px-6 py-10 text-center text-sm text-emerald-950/70">
      {text}
    </div>
  );
}

function formatDate(value: string) {
  return new Intl.DateTimeFormat("bn-BD", {
    day: "numeric",
    month: "long",
    year: "numeric",
  }).format(new Date(value));
}

export default async function Home() {
  const [packages, guides, gallery, faqs, settings] = await Promise.all([
    getActivePackages(),
    getActiveGuides(),
    getActiveGalleryItems(),
    getActiveFaqs(),
    getPublicSiteSettings(),
  ]);

  const agencyName =
    typeof settings.agencyName === "string"
      ? settings.agencyName
      : "আওফা হজ কাফেলা";

  return (
    <InquiryForm packages={packages} guides={guides}>
      <main className="min-h-screen overflow-clip bg-[#fbfaf6] text-stone-900">
        <header className="fixed inset-x-0 top-0 z-40 border-b border-white/10 bg-emerald-950/95 text-white backdrop-blur">
          <div className="mx-auto flex h-16 max-w-7xl items-center justify-between px-5 lg:px-8">
            <a href="#home" className="font-bold">
              {agencyName}
            </a>
            <nav
              aria-label="প্রধান নেভিগেশন"
              className="hidden items-center gap-6 text-sm md:flex"
            >
              <a href="#packages" className="hover:text-emerald-200">
                প্যাকেজ
              </a>
              <a href="#services" className="hover:text-emerald-200">
                সেবাসমূহ
              </a>
              <a href="#journey" className="hover:text-emerald-200">
                হজের ধাপ
              </a>
              <a href="#guides" className="hover:text-emerald-200">
                গাইড
              </a>
              <a href="#gallery" className="hover:text-emerald-200">
                গ্যালারি
              </a>
              <a href="#faq" className="hover:text-emerald-200">
                প্রশ্নোত্তর
              </a>
            </nav>
            <a
              href="tel:+8801732548837"
              className="rounded-full bg-white px-4 py-2 text-sm font-bold text-emerald-950 hover:bg-emerald-100"
            >
              কল করুন
            </a>
          </div>
        </header>

        <section
          id="home"
          className="relative flex min-h-[680px] items-center bg-emerald-950 pt-16 text-white"
        >
          <HeroMedia />
          <div className="relative z-10 mx-auto grid w-full max-w-7xl gap-10 px-5 py-20 lg:grid-cols-[1.15fr_.85fr] lg:px-8">
            <div className="max-w-3xl">
              <p className="mb-5 inline-flex rounded-full border border-emerald-300/30 bg-emerald-900/60 px-4 py-2 text-sm text-emerald-100">
                বিশ্বস্ত হজ ও উমরাহ সেবা
              </p>
              <h1 className="text-4xl leading-tight font-bold sm:text-6xl">
                পবিত্র সফরের প্রতিটি ধাপে
                <span className="block text-amber-200">আপনার বিশ্বস্ত সঙ্গী</span>
              </h1>
              <p className="mt-6 max-w-2xl text-lg leading-8 text-emerald-50/80">
                আস্থাভাজন গাইড, সুসংগঠিত যাত্রা পরিকল্পনা এবং প্রয়োজনীয় সেবায় আমরা
                পাশে আছি।
              </p>
              <div className="mt-8 flex flex-wrap gap-3">
                <a
                  href="#packages"
                  className="rounded-full bg-amber-300 px-6 py-3 font-bold text-emerald-950"
                >
                  প্যাকেজ দেখুন
                </a>
                <BookingTrigger className="rounded-full border border-white/30 px-6 py-3 font-bold">
                  জিজ্ঞাসা করুন
                </BookingTrigger>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-3 self-end">
              {[
                "যথাযথ গাইডেন্স",
                "সহজ যোগাযোগ",
                "সুষম পরিকল্পনা",
                "নিরাপদ যাত্রা",
              ].map((text, index) => (
                <div
                  key={text}
                  className={`rounded-3xl border border-white/10 p-5 ${index === 1 || index === 2 ? "bg-white/10" : "bg-emerald-900/70"}`}
                >
                  <div className="mb-8 h-10 w-10 rounded-full bg-amber-300/90" />
                  <p className="font-bold">{text}</p>
                </div>
              ))}
            </div>
          </div>
        </section>

        <section id="services" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-sm font-bold text-emerald-700">আমাদের সেবা</p>
            <h2 className="mt-2 text-3xl font-bold text-emerald-950">
              পবিত্র যাত্রার জন্য পূর্ণাঙ্গ সহায়তা
            </h2>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            {[
              ["হজ প্যাকেজ", "পরিকল্পিত হজ সফরের সেবা"],
              ["উমরাহ প্যাকেজ", "নির্দিষ্ট সময়ের উমরাহ সেবা"],
              ["দলনেতা ও গাইড", "অভিজ্ঞ গাইডের সহায়তা"],
              ["যাত্রা সহায়তা", "প্রস্তুতি থেকে ফিরে আসা পর্যন্ত সহযোগিতা"],
            ].map(([title, text]) => (
              <article
                key={title}
                className="rounded-3xl border border-emerald-950/10 bg-white p-7 shadow-sm"
              >
                <div className="mb-5 h-12 w-12 rounded-2xl bg-emerald-100" />
                <h3 className="text-xl font-bold text-emerald-950">{title}</h3>
                <p className="mt-2 text-sm leading-6 text-stone-600">{text}</p>
              </article>
            ))}
          </div>
        </section>

        <JourneyTimeline />

        <section id="packages" className="bg-emerald-950 py-20 text-white">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mb-10">
              <p className="text-sm font-bold text-emerald-300">সক্রিয় প্যাকেজ</p>
              <h2 className="mt-2 text-3xl font-bold">হজ ও উমরাহ প্যাকেজসমূহ</h2>
            </div>
            {packages.length ? (
              <div className="grid gap-5 md:grid-cols-2 lg:grid-cols-3">
                {packages.map((item) => (
                  <article
                    key={item.id}
                    className="rounded-3xl border border-white/10 bg-white p-6 text-stone-900"
                  >
                    <p className="text-sm font-bold text-emerald-700">
                      {item.type === "hajj" ? "হজ" : "উমরাহ"}
                    </p>
                    <h3 className="mt-2 text-xl font-bold text-emerald-950">
                      {item.title}
                    </h3>
                    <dl className="mt-5 space-y-3 text-sm">
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">প্রস্থান</dt>
                        <dd>{formatDate(item.departure)}</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">মেয়াদ</dt>
                        <dd>{item.durationDays} দিন</dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">ফ্লাইট</dt>
                        <dd>
                          {item.flightType === "direct" ? "সরাসরি" : "আন্তঃযোজন"}
                        </dd>
                      </div>
                      <div className="flex justify-between gap-4">
                        <dt className="text-stone-500">বাকি আসন</dt>
                        <dd>{item.seatsLeft}</dd>
                      </div>
                    </dl>
                    <p className="mt-5 border-t border-stone-100 pt-4 text-sm leading-6 text-stone-600">
                      {item.priceNote}
                    </p>
                    <BookingTrigger
                      packageId={item.id}
                      disabled={item.seatsLeft < 1}
                      className="mt-5 block w-full rounded-xl bg-emerald-900 py-3 text-center font-bold text-white enabled:hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {item.seatsLeft < 1 ? "পূর্ণ" : "যোগাযোগ করুন"}
                    </BookingTrigger>
                  </article>
                ))}
              </div>
            ) : (
              <EmptyState text="এই সময়ে কোনো সক্রিয় প্যাকেজ প্রকাশ করা নেই।" />
            )}
          </div>
        </section>

        <section id="guides" className="mx-auto max-w-7xl px-5 py-20 lg:px-8">
          <div className="mb-10">
            <p className="text-sm font-bold text-emerald-700">আমাদের গাইড</p>
            <h2 className="mt-2 text-3xl font-bold text-emerald-950">
              অভিজ্ঞ দলের পরিচিতি
            </h2>
          </div>
          {guides.length ? (
            <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
              {guides.map((guide) => (
                <article
                  key={guide.id}
                  className="overflow-hidden rounded-3xl border border-emerald-950/10 bg-white"
                >
                  {guide.photo ? (
                    // eslint-disable-next-line @next/next/no-img-element
                    <img
                      src={guide.photo}
                      alt={guide.name}
                      className="h-64 w-full object-cover"
                    />
                  ) : (
                    <div className="grid h-64 place-items-center bg-emerald-50 text-5xl font-bold text-emerald-800">
                      {guide.name.slice(0, 1)}
                    </div>
                  )}
                  <div className="p-6">
                    <p className="text-sm text-emerald-700">{guide.role}</p>
                    <h3 className="mt-1 text-xl font-bold">{guide.name}</h3>
                    {guide.bio ? (
                      <p className="mt-3 line-clamp-3 text-sm leading-6 text-stone-600">
                        {guide.bio}
                      </p>
                    ) : null}
                    <BookingTrigger
                      guideId={guide.id}
                      disabled={guide.isFull}
                      className="mt-5 w-full rounded-xl bg-emerald-900 py-3 text-center font-bold text-white enabled:hover:bg-emerald-800 disabled:cursor-not-allowed disabled:opacity-50"
                    >
                      {guide.isFull ? "পূর্ণ" : "এই গাইডসহ বুকিং"}
                    </BookingTrigger>
                  </div>
                </article>
              ))}
            </div>
          ) : (
            <EmptyState text="বর্তমানে কোনো গাইডের তথ্য প্রকাশ করা নেই।" />
          )}
        </section>

        <section id="gallery" className="bg-stone-100 py-20">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <div className="mb-10">
              <p className="text-sm font-bold text-emerald-700">ফটো গ্যালারি</p>
              <h2 className="mt-2 text-3xl font-bold text-emerald-950">
                যাত্রার স্মৃতিচিত্র
              </h2>
            </div>
            {gallery.length ? (
              <div className="grid grid-cols-2 gap-3 md:grid-cols-3 lg:grid-cols-4">
                {gallery.map((item) => (
                  // eslint-disable-next-line @next/next/no-img-element
                  <img
                    key={item.id}
                    src={item.image}
                    alt={item.alt}
                    className="h-56 w-full rounded-2xl object-cover"
                  />
                ))}
              </div>
            ) : (
              <EmptyState text="এখনও কোনো ছবি প্রকাশ করা হয়নি।" />
            )}
          </div>
        </section>

        <section id="faq" className="mx-auto max-w-4xl px-5 py-20 lg:px-8">
          <div className="mb-10 text-center">
            <p className="text-sm font-bold text-emerald-700">সাধারণ জিজ্ঞাসা</p>
            <h2 className="mt-2 text-3xl font-bold text-emerald-950">
              প্রশ্নোত্তর
            </h2>
          </div>
          {faqs.length ? (
            <div className="divide-y divide-emerald-950/10 rounded-3xl border border-emerald-950/10 bg-white px-6">
              {faqs.map((faq) => (
                <details key={faq.id} className="group py-5">
                  <summary className="cursor-pointer list-none pr-8 font-bold text-emerald-950 marker:hidden">
                    {faq.question}
                  </summary>
                  <p className="mt-3 leading-7 text-stone-600">{faq.answer}</p>
                </details>
              ))}
            </div>
          ) : (
            <EmptyState text="এখনও কোনো প্রশ্নোত্তর প্রকাশ করা হয়নি।" />
          )}
        </section>

        <section id="inquiry" className="bg-emerald-50 py-20">
          <div className="mx-auto grid max-w-7xl gap-10 px-5 lg:grid-cols-[.7fr_1.3fr] lg:px-8">
            <div>
              <p className="text-sm font-bold text-emerald-700">জিজ্ঞাসা করুন</p>
              <h2 className="mt-2 text-3xl font-bold text-emerald-950">
                আপনার যাত্রা শুরু হোক সহজে
              </h2>
              <p className="mt-4 leading-7 text-stone-600">
                ফর্ম পূরণ করুন। আমাদের প্রতিনিধি আপনার সঙ্গে যোগাযোগ করবে।
              </p>
              <div className="mt-6 space-y-2 text-sm font-semibold text-emerald-950">
                <p>ফোন: 01732548837</p>
                <p>লাইসেন্স নং: 0816</p>
                <p>আফতাবনগর, ঢাকা</p>
              </div>
            </div>
            <BookingTrigger className="h-12 rounded-xl bg-emerald-900 px-6 font-bold text-white hover:bg-emerald-800">
              বুকিং অনুরোধ শুরু করুন
            </BookingTrigger>
          </div>
        </section>

        <footer className="bg-emerald-950 py-10 text-emerald-100">
          <div className="mx-auto max-w-7xl px-5 lg:px-8">
            <p className="font-bold text-white">{agencyName}</p>
            <p className="mt-2 text-sm">
              আফতাবনগর, ঢাকা · 01732548837 · লাইসেন্স নং 0816
            </p>
          </div>
        </footer>
      </main>
      <ChatWidget />
    </InquiryForm>
  );
}
