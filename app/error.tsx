"use client";
import Link from "next/link";
export default function ErrorBoundary({ reset }: { reset: () => void }) {
  return (
    <main className="empty-page">
      <p className="eyebrow">A LITTLE PAUSE</p>
      <h1>Let’s try that again.</h1>
      <p>
        Something interrupted your invitation. Your saved response is safe.
        Please try again in a moment.
      </p>
      <button className="button primary" onClick={reset}>
        TRY AGAIN
      </button>
      <Link className="text-link" href="/">
        BACK TO THE WEDDING
      </Link>
    </main>
  );
}
