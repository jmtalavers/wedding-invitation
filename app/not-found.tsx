import Link from "next/link";
export default function NotFound() {
  return (
    <main className="empty-page">
      <p className="eyebrow">A LITTLE DETOUR</p>
      <h1>Our story is over here.</h1>
      <p>
        We couldn’t find that page, but we’d love to welcome you to our
        celebration.
      </p>
      <Link className="button primary" href="/">
        BACK TO THE INVITATION
      </Link>
    </main>
  );
}
