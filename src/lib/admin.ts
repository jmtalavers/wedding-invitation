import "server-only";
import { serviceClient } from "./supabase/server";
import type { AdminInvitation } from "@/src/types/wedding";
export async function listInvitations(): Promise<AdminInvitation[]> {
  // Paginate to avoid silently dropping guests beyond Supabase's default 1,000-row limit.
  const rows: AdminInvitation[] = [];
  for (let start = 0; ; start += 1000) {
    const { data, error } = await serviceClient()
      .from("invitations")
      .select(
        "id,guest_name,max_guests,is_active,expires_at,created_at,rsvp_responses(attending,attendee_count,dietary_restrictions,message,updated_at)",
      )
      .order("created_at", { ascending: false })
      .order("id")
      .range(start, start + 999);
    if (error)
      throw new Error(
        "Could not load the guest list. Check the database migration and try again.",
      );
    rows.push(
      ...(data.map((row) => ({
        ...row,
        rsvp_responses: Array.isArray(row.rsvp_responses)
          ? row.rsvp_responses[0] || null
          : row.rsvp_responses,
      })) as AdminInvitation[]),
    );
    if (data.length < 1000) break;
  }
  return rows;
}
