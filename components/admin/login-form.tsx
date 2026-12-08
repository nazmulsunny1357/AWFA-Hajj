"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [fieldErrors, setFieldErrors] = useState<
    Partial<Record<"email" | "password", string>>
  >({});
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    const errors: Partial<Record<"email" | "password", string>> = {};
    if (!email.trim()) errors.email = "ইমেইল দিতে হবে।";
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email.trim())) {
      errors.email = "সঠিক ইমেইল লিখুন।";
    }
    if (!password) errors.password = "পাসওয়ার্ড দিতে হবে।";
    setFieldErrors(errors);
    if (Object.keys(errors).length) return;
    setError("");
    setBusy(true);
    try {
      const response = await fetch("/api/admin/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const result: unknown = await response.json();
      if (!response.ok) {
        const message =
          typeof result === "object" &&
          result !== null &&
          "error" in result &&
          typeof result.error === "string"
            ? result.error
            : "লগইন করা যায়নি।";
        throw new Error(message);
      }
      router.replace("/admin");
      router.refresh();
    } catch (reason) {
      setError(
        reason instanceof Error
          ? reason.message
          : "সার্ভারের সঙ্গে যোগাযোগ করা যায়নি।",
      );
    } finally {
      setBusy(false);
    }
  }

  return (
    <main className="grid min-h-screen place-items-center bg-emerald-950 p-4">
      <form
        onSubmit={submit}
        noValidate
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-9"
      >
        <p className="text-sm font-bold text-emerald-700">AWFA Hajj Kafela</p>
        <h1 className="mt-2 text-2xl font-bold text-emerald-950">
          অ্যাডমিন লগইন
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          আপনার অ্যাডমিন অ্যাকাউন্ট দিয়ে প্রবেশ করুন।
        </p>
        <label className="mt-6 block text-base font-semibold" htmlFor="email">
          ইমেইল<span className="ml-1 text-red-600">*</span>
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          value={email}
          onChange={(event) => {
            setEmail(event.target.value);
            setFieldErrors((current) => ({ ...current, email: undefined }));
          }}
          aria-invalid={Boolean(fieldErrors.email)}
          className={`mt-2 min-h-12 w-full rounded-xl border px-4 py-3 text-base outline-none focus:border-emerald-700 ${
            fieldErrors.email ? "border-red-600" : "border-stone-300"
          }`}
        />
        {fieldErrors.email ? (
          <p role="alert" className="mt-1 text-sm text-red-700">
            {fieldErrors.email}
          </p>
        ) : null}
        <label
          className="mt-4 block text-base font-semibold"
          htmlFor="password"
        >
          পাসওয়ার্ড<span className="ml-1 text-red-600">*</span>
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          value={password}
          onChange={(event) => {
            setPassword(event.target.value);
            setFieldErrors((current) => ({ ...current, password: undefined }));
          }}
          aria-invalid={Boolean(fieldErrors.password)}
          className={`mt-2 min-h-12 w-full rounded-xl border px-4 py-3 text-base outline-none focus:border-emerald-700 ${
            fieldErrors.password ? "border-red-600" : "border-stone-300"
          }`}
        />
        {fieldErrors.password ? (
          <p role="alert" className="mt-1 text-sm text-red-700">
            {fieldErrors.password}
          </p>
        ) : null}
        {error ? (
          <p
            role="alert"
            className="mt-4 rounded-lg bg-red-50 p-3 text-sm text-red-800"
          >
            {error}
          </p>
        ) : null}
        <button
          type="submit"
          disabled={busy}
          className="mt-6 min-h-14 w-full rounded-xl bg-emerald-900 px-5 py-4 text-lg font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {busy ? "প্রবেশ করা হচ্ছে…" : "লগইন"}
        </button>
      </form>
    </main>
  );
}
