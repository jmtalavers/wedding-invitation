import { z } from "zod";
import { wedding } from "@/src/config/wedding";
import { tokenSchema, rsvpSchema } from "@/src/lib/validation/rsvp";
import { serviceClient } from "@/src/lib/supabase/server";
import { hashToken } from "@/src/lib/invitations/tokens";
import { checkOrigin, json, rateLimit, readBody } from "@/src/lib/http";
import { isConfigured } from "@/src/lib/env";
export async function POST(request: Request) {
  if (!checkOrigin(request))
    return json({ message: "This request is not permitted." }, 403);
  if (!isConfigured())
    return json(
      {
        message:
          "RSVP service is not yet available. Please contact the couple.",
      },
      503,
    );
  try {
    if (!(await rateLimit(request, "rsvp")))
      return json(
        {
          message:
            "You’ve sent several replies. Please wait a minute and try again.",
        },
        429,
      );
    const body = await readBody(request);
    const input = rsvpSchema
      .and(z.object({ token: tokenSchema }))
      .safeParse(body);
    if (!input.success)
      return json({ message: input.error.issues[0].message }, 400);
    const { attending, attendee_count, dietary_restrictions, message, token } =
      input.data;
    const { error } = await serviceClient().rpc("submit_rsvp", {
      p_token_hash: hashToken(token),
      p_attending: attending === "yes",
      p_count: attending === "yes" ? attendee_count : 0,
      p_dietary: attending === "yes" ? dietary_restrictions : "",
      p_message: message,
      p_deadline: wedding.rsvpDeadline,
    });
    if (error) {
      const known: Record<string, string> = {
        invitation_invalid:
          "This invitation is invalid or no longer available. Please contact the couple.",
        deadline_passed:
          "The RSVP deadline has passed. Please contact the couple directly.",
        guest_limit:
          "The guest count exceeds the seats reserved for your invitation.",
      };
      return json(
        {
          message:
            known[error.message] ||
            "Your reply couldn’t be saved. Please try again shortly.",
        },
        known[error.message] ? 400 : 503,
      );
    }
    return json({
      message:
        attending === "yes"
          ? "Thank you for responding! We are grateful to have you as part of our story."
          : "Thank you for letting us know. You’ll be missed, and we’ll be keeping you close in our hearts.",
    });
  } catch {
    return json(
      { message: "We couldn’t process your reply. Please try again shortly." },
      400,
    );
  }
}
