import Link from "next/link";
import type { Metadata } from "next";

export const metadata: Metadata = {
  title: "Page not found",
};

export default function NotFound() {
  return (
    <main className="mx-auto flex min-h-[70vh] max-w-xl flex-col items-center justify-center px-6 py-24 text-center">
      <p className="text-lg font-semibold tracking-widest text-red-500 rounded-2xl bg-red-200/30 p-5">404</p>
      <h1 className="mt-3 text-3xl font-semibold text-zinc-900">
        Page not found
      </h1>
      <p className="mt-4 text-zinc-600">
        The URL may have changed, or the page may have been removed.
      </p>
      <Link
        href="/"
        className="mt-3 rounded-lg px-2 py-1 text-center font-medium text-white transition cursor-pointer bg-green-600 hover:bg-green-800"
      >
        Back to home
      </Link>
    </main>
  );
}
