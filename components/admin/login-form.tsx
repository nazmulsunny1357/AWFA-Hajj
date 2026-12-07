"use client";

import { useRouter } from "next/navigation";
import { useState, type FormEvent } from "react";

export default function LoginForm() {
  const router = useRouter();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [busy, setBusy] = useState(false);

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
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
        className="w-full max-w-md rounded-3xl bg-white p-6 shadow-2xl sm:p-9"
      >
        <p className="text-sm font-bold text-emerald-700">AWFA Hajj Kafela</p>
        <h1 className="mt-2 text-2xl font-bold text-emerald-950">
          অ্যাডমিন লগইন
        </h1>
        <p className="mt-2 text-sm text-stone-600">
          আপনার অ্যাডমিন অ্যাকাউন্ট দিয়ে প্রবেশ করুন।
        </p>
        <label className="mt-6 block text-sm font-semibold" htmlFor="email">
          ইমেইল
        </label>
        <input
          id="email"
          type="email"
          autoComplete="username"
          required
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          className="mt-2 w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
        />
        <label className="mt-4 block text-sm font-semibold" htmlFor="password">
          পাসওয়ার্ড
        </label>
        <input
          id="password"
          type="password"
          autoComplete="current-password"
          required
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          className="mt-2 w-full rounded-xl border border-stone-300 px-4 py-3 outline-none focus:border-emerald-700"
        />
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
          className="mt-6 w-full rounded-xl bg-emerald-900 px-5 py-3 font-bold text-white hover:bg-emerald-800 disabled:opacity-60"
        >
          {busy ? "প্রবেশ করা হচ্ছে…" : "লগইন"}
        </button>
      </form>
    </main>
  );
}
