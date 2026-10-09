import "server-only";
import { serviceClient } from "@/src/lib/supabase/server";
import { tokenSchema } from "@/src/lib/validation/rsvp";
import { hashToken } from "./tokens";
import type { GuestInvitation } from "@/src/types/wedding";
export async function resolveInvitation(
  token: string,
): Promise<GuestInvitation | null> {
  if (!tokenSchema.safeParse(token).success) return null;
  const { data, error } = await serviceClient()
    .from("invitations")
    .select(
      "guest_name,max_guests,is_active,expires_at,rsvp_responses(attending,attendee_count,dietary_restrictions,message,updated_at)",
    )
    .eq("token_hash", hashToken(token))
    .maybeSingle();
  if (error)
    throw new Error(
      "Your invitation could not be loaded. Please try again shortly.",
    );
  if (
    !data ||
    !data.is_active ||
    (data.expires_at && Date.parse(data.expires_at) <= Date.now())
  )
    return null;
  const response = Array.isArray(data.rsvp_responses)
    ? data.rsvp_responses[0] || null
    : data.rsvp_responses;
  return { guest_name: data.guest_name, max_guests: data.max_guests, response };
}
