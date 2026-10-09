import type { Metadata } from "next";
import Link from "next/link";
import { WeddingPage } from "@/src/components/wedding/WeddingPage";
import { resolveInvitation } from "@/src/lib/invitations/server";
import { wedding } from "@/src/config/wedding";
import { isConfigured } from "@/src/lib/env";
export const dynamic = "force-dynamic";
export const metadata: Metadata = {
  title: "You’re Invited — A Celebration of Love",
  robots: { index: false, follow: false },
  openGraph: {
    title: "You’re Invited — A Celebration of Love",
    description: "We can’t wait to celebrate with you.",
    images: ["/opengraph-image"],
  },
};
export default async function InvitationPage({
  params,
}: {
  params: Promise<{ token: string }>;
}) {
  const { token } = await params;
  if (!isConfigured()) return <Unavailable setup />;
  const invitation = await resolveInvitation(token);
  if (!invitation) return <Unavailable />;
  return <WeddingPage invitation={invitation} token={token} />;
}
function Unavailable({ setup = false }: { setup?: boolean }) {
  return (
    <main className="empty-page">
      <span className="signature">With love</span>
      <h1>
        {setup
          ? "Your invitation is on its way."
          : "Let’s find your invitation."}
      </h1>
      <p>
        {setup
          ? "Personal invitations are not available just yet. Please contact our coordinator for help."
          : "This link may have expired or is no longer active. Please check the link shared with you, or get in touch for a new invitation."}
      </p>
      <a className="button primary" href={`mailto:${wedding.contact.email}`}>
        CONTACT OUR COORDINATOR
      </a>
      <Link className="text-link" href="/">
        EXPLORE THE WEDDING
      </Link>
    </main>
  );
}
