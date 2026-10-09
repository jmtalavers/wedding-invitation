import Link from "next/link";
import { redirect } from "next/navigation";
import { getAdmin } from "@/src/lib/auth";
import { isConfigured } from "@/src/lib/env";
import { AdminLogin } from "@/src/components/admin/AdminLogin";
export const dynamic = "force-dynamic";
export default async function LoginPage() {
  if (await getAdmin()) redirect("/admin/rsvp");
  return (
    <main className="empty-page">
      <Link href="/" className="signature">
        A celebration of love
      </Link>
      <p className="eyebrow">PRIVATE WEDDING MANAGEMENT</p>
      <h1>Welcome back.</h1>
      {isConfigured() ? (
        <AdminLogin />
      ) : (
        <p>
          Management is not configured yet. Follow the Supabase setup in
          README.md and add your environment variables to enable secure sign-in.
        </p>
      )}
    </main>
  );
}
