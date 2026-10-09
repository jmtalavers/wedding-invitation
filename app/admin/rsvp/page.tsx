import { redirect } from "next/navigation";
import { getAdmin } from "@/src/lib/auth";
import { listInvitations } from "@/src/lib/admin";
import { AdminDashboard } from "@/src/components/admin/AdminDashboard";
export const dynamic = "force-dynamic";
export default async function AdminPage() {
  if (!(await getAdmin())) redirect("/admin/login");
  return <AdminDashboard invitations={await listInvitations()} />;
}
