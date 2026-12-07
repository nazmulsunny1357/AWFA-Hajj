"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState, type ReactNode } from "react";

type AdminProfile = { name: string; email: string };

const navigation = [
  { href: "/admin", label: "ড্যাশবোর্ড" },
  { href: "/admin/inquiries", label: "জিজ্ঞাসা" },
  { href: "/admin/packages", label: "প্যাকেজ" },
  { href: "/admin/guides", label: "গাইড" },
  { href: "/admin/members", label: "সদস্য" },
  { href: "/admin/gallery", label: "গ্যালারি" },
  { href: "/admin/faqs", label: "সাধারণ FAQ" },
  { href: "/admin/settings", label: "সেটিংস" },
  { href: "/admin/chat-faqs", label: "চ্যাট FAQ" },
  { href: "/admin/unanswered-questions", label: "উত্তরহীন প্রশ্ন" },
];

function isProfile(value: unknown): value is AdminProfile {
  return (
    typeof value === "object" &&
    value !== null &&
    "name" in value &&
    typeof value.name === "string" &&
    "email" in value &&
    typeof value.email === "string"
  );
}

export default function AdminShell({ children }: { children: ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();
  const isLoginPage = pathname === "/admin/login";
  const [admin, setAdmin] = useState<AdminProfile | null>(null);
  const [status, setStatus] = useState<"loading" | "ready" | "error">(
    isLoginPage ? "ready" : "loading",
  );
  const [error, setError] = useState("");

  useEffect(() => {
    if (isLoginPage) return;
    let active = true;

    async function checkSession() {
      let step = "sending request";
      try {
        const response = await fetch("/api/admin/me", {
          credentials: "same-origin",
          cache: "no-store",
        });
        step = "checking HTTP response";
        if (response.status === 401) {
          if (process.env.NODE_ENV === "development") {
            console.error("Admin session check failed at:", step, response.status);
          }
          router.replace("/admin/login");
          return;
        }
        if (!response.ok) {
          throw new Error("অ্যাডমিন সেশন যাচাই করা যায়নি। আবার চেষ্টা করুন।");
        }

        step = "reading response JSON";
        const body: unknown = await response.json();
        step = "validating success flag";
        if (
          typeof body !== "object" ||
          body === null ||
          !("success" in body) ||
          body.success !== true
        ) {
          throw new Error("অ্যাডমিন সেশন যাচাই করা যায়নি। আবার চেষ্টা করুন।");
        }

        step = "validating response data";
        if (
          !("data" in body) ||
          typeof body.data !== "object" ||
          body.data === null
        ) {
          throw new Error("অ্যাডমিন সেশন যাচাই করা যায়নি। আবার চেষ্টা করুন।");
        }

        step = "validating admin profile";
        if (!("admin" in body.data) || !isProfile(body.data.admin)) {
          throw new Error("অ্যাডমিন সেশন যাচাই করা যায়নি। আবার চেষ্টা করুন।");
        }

        if (active) {
          setAdmin(body.data.admin);
          setStatus("ready");
        }
      } catch (reason) {
        if (process.env.NODE_ENV === "development") {
          console.error("Admin session check failed at:", step, reason);
        }
        if (active) {
          setError(
            reason instanceof Error
              ? reason.message
              : "সার্ভারের সঙ্গে যোগাযোগ করা যায়নি।",
          );
          setStatus("error");
        }
      }
    }

    void checkSession();
    return () => {
      active = false;
    };
  }, [isLoginPage, router]);

  async function logout() {
    try {
      const response = await fetch("/api/admin/logout", { method: "POST" });
      if (!response.ok) throw new Error("লগআউট করা যায়নি।");
      router.replace("/admin/login");
      router.refresh();
    } catch (reason) {
      setError(reason instanceof Error ? reason.message : "লগআউট করা যায়নি।");
    }
  }

  if (isLoginPage) return children;

  if (status === "loading") {
    return (
      <main className="grid min-h-screen place-items-center bg-stone-100 p-6 text-emerald-950">
        সেশন যাচাই হচ্ছে…
      </main>
    );
  }

  if (status === "error") {
    return (
      <main className="grid min-h-screen place-items-center bg-stone-100 p-6">
        <div className="max-w-md rounded-2xl bg-white p-6 text-center shadow">
          <p role="alert" className="text-red-700">
            {error}
          </p>
          <button
            type="button"
            onClick={() => window.location.reload()}
            className="mt-4 rounded-lg bg-emerald-900 px-4 py-2 font-semibold text-white"
          >
            আবার চেষ্টা করুন
          </button>
        </div>
      </main>
    );
  }

  return (
    <div className="min-h-screen bg-stone-100 text-stone-900">
      <header className="bg-emerald-950 text-white">
        <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-3 px-4 py-4 sm:px-6">
          <div>
            <p className="text-lg font-bold">AWFA Hajj Kafela</p>
            <p className="text-sm text-emerald-100">
              {admin?.name} · {admin?.email}
            </p>
          </div>
          <button
            type="button"
            onClick={logout}
            className="rounded-lg border border-white/30 px-4 py-2 text-sm font-semibold hover:bg-white/10"
          >
            লগআউট
          </button>
        </div>
      </header>
      <nav
        aria-label="অ্যাডমিন নেভিগেশন"
        className="border-b border-emerald-950/10 bg-white"
      >
        <div className="mx-auto flex max-w-7xl gap-2 overflow-x-auto px-4 py-3 sm:px-6">
          {navigation.map((item) => {
            const active =
              item.href === "/admin"
                ? pathname === item.href
                : pathname.startsWith(item.href);
            return (
              <Link
                key={item.href}
                href={item.href}
                aria-current={active ? "page" : undefined}
                className={`shrink-0 rounded-full px-4 py-2 text-sm font-semibold ${
                  active
                    ? "bg-emerald-900 text-white"
                    : "bg-stone-100 text-stone-700 hover:bg-emerald-50"
                }`}
              >
                {item.label}
              </Link>
            );
          })}
        </div>
      </nav>
      <main className="mx-auto max-w-7xl px-4 py-6 sm:px-6 sm:py-8">
        {error ? (
          <p
            role="alert"
            className="mb-4 rounded-xl bg-red-50 p-3 text-red-800"
          >
            {error}
          </p>
        ) : null}
        {children}
      </main>
    </div>
  );
}
