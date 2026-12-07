"use client";

import Link from "next/link";
import { useEffect, useState } from "react";

type DashboardData = {
  newToday: number;
  newThisWeek: number;
  byStatus: { status: string; count: number }[];
  byGuide: { guide: string; count: number }[];
};

function isDashboardData(value: unknown): value is DashboardData {
  return (
    typeof value === "object" &&
    value !== null &&
    "newToday" in value &&
    typeof value.newToday === "number" &&
    "newThisWeek" in value &&
    typeof value.newThisWeek === "number" &&
    "byStatus" in value &&
    Array.isArray(value.byStatus) &&
    "byGuide" in value &&
    Array.isArray(value.byGuide)
  );
}

const statusNames: Record<string, string> = {
  new: "নতুন",
  contacted: "যোগাযোগ হয়েছে",
  confirmed: "নিশ্চিত",
  cancelled: "বাতিল",
};

export default function Dashboard() {
  const [data, setData] = useState<DashboardData | null>(null);
  const [error, setError] = useState("");

  useEffect(() => {
    let active = true;
    async function load() {
      try {
        const response = await fetch("/api/admin/dashboard", {
          cache: "no-store",
        });
        const body: unknown = await response.json();
        if (!response.ok || !isDashboardData(body)) {
          throw new Error(
            typeof body === "object" &&
              body !== null &&
              "error" in body &&
              typeof body.error === "string"
              ? body.error
              : "ড্যাশবোর্ডের তথ্য আনা যায়নি।",
          );
        }
        if (active) setData(body);
      } catch (reason) {
        if (active)
          setError(reason instanceof Error ? reason.message : "তথ্য আনা যায়নি।");
      }
    }
    void load();
    return () => {
      active = false;
    };
  }, []);

  if (error)
    return (
      <p role="alert" className="text-red-800">
        {error}
      </p>
    );
  if (!data) return <p>ড্যাশবোর্ডের তথ্য আনা হচ্ছে…</p>;

  const total = data.byStatus.reduce((sum, item) => sum + item.count, 0);
  return (
    <div>
      <div className="mb-6 flex flex-wrap items-end justify-between gap-3">
        <div>
          <p className="text-sm font-bold text-emerald-700">সারসংক্ষেপ</p>
          <h1 className="mt-1 text-2xl font-bold text-emerald-950 sm:text-3xl">
            ড্যাশবোর্ড
          </h1>
        </div>
        <Link
          href="/admin/inquiries"
          className="rounded-xl bg-emerald-900 px-4 py-2.5 text-sm font-bold text-white"
        >
          জিজ্ঞাসা দেখুন
        </Link>
      </div>
      <section className="grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
        {[
          ["আজকের নতুন জিজ্ঞাসা", data.newToday],
          ["এই সপ্তাহের জিজ্ঞাসা", data.newThisWeek],
          ["মোট জিজ্ঞাসা", total],
        ].map(([label, count]) => (
          <article
            key={label}
            className="rounded-2xl border border-stone-200 bg-white p-5 shadow-sm"
          >
            <p className="text-sm text-stone-600">{label}</p>
            <p className="mt-3 text-3xl font-bold text-emerald-950">{count}</p>
          </article>
        ))}
      </section>
      <div className="mt-6 grid gap-5 lg:grid-cols-2">
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="text-lg font-bold text-emerald-950">অবস্থা অনুযায়ী</h2>
          {data.byStatus.length ? (
            <ul className="mt-4 divide-y divide-stone-100">
              {data.byStatus.map(({ status, count }) => (
                <li
                  key={status}
                  className="flex justify-between gap-4 py-3 text-sm"
                >
                  <span>{statusNames[status] ?? status}</span>
                  <span className="font-bold">{count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-stone-600">
              এখনও কোনো জিজ্ঞাসা নেই।
            </p>
          )}
        </section>
        <section className="rounded-2xl border border-stone-200 bg-white p-5">
          <h2 className="text-lg font-bold text-emerald-950">গাইড অনুযায়ী</h2>
          {data.byGuide.length ? (
            <ul className="mt-4 divide-y divide-stone-100">
              {data.byGuide.map(({ guide, count }) => (
                <li
                  key={guide}
                  className="flex justify-between gap-4 py-3 text-sm"
                >
                  <span>{guide}</span>
                  <span className="font-bold">{count}</span>
                </li>
              ))}
            </ul>
          ) : (
            <p className="mt-4 text-sm text-stone-600">
              এখনও কোনো জিজ্ঞাসা নেই।
            </p>
          )}
        </section>
      </div>
    </div>
  );
}
