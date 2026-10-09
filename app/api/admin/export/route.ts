import { getAdmin } from "@/src/lib/auth";
import { listInvitations } from "@/src/lib/admin";
import { csvCell } from "@/src/lib/csv";
import { json } from "@/src/lib/http";
export async function GET() {
  if (!(await getAdmin())) return json({ message: "Unauthorized." }, 401);
  const rows = await listInvitations();
  const csv = [
    [
      "Guest",
      "Allowance",
      "Active",
      "Status",
      "Attendees",
      "Dietary requirements",
      "Message",
      "Updated",
    ],
    ...rows.map((row) => [
      row.guest_name,
      row.max_guests,
      row.is_active,
      row.rsvp_responses
        ? row.rsvp_responses.attending
          ? "Accepted"
          : "Declined"
        : "Pending",
      row.rsvp_responses?.attendee_count || 0,
      row.rsvp_responses?.dietary_restrictions,
      row.rsvp_responses?.message,
      row.rsvp_responses?.updated_at,
    ]),
  ]
    .map((row) => row.map(csvCell).join(","))
    .join("\r\n");
  return new Response(`\uFEFF${csv}`, {
    headers: {
      "Content-Type": "text/csv; charset=utf-8",
      "Content-Disposition": "attachment; filename=wedding-rsvps.csv",
      "Cache-Control": "private, no-store",
    },
  });
}
