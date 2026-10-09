import { z } from "zod";
export const tokenSchema = z
  .string()
  .regex(/^[a-f0-9]{64}$/, "This invitation link is invalid.");
export const rsvpSchema = z
  .object({
    attending: z.enum(["yes", "no"], {
      message: "Please let us know if you can attend.",
    }),
    attendee_count: z.number().int().min(0).max(30),
    dietary_restrictions: z
      .string()
      .trim()
      .max(1000, "Please use no more than 1,000 characters."),
    message: z
      .string()
      .trim()
      .max(2000, "Please use no more than 2,000 characters."),
  })
  .superRefine((data, ctx) => {
    if (data.attending === "yes" && data.attendee_count < 1)
      ctx.addIssue({
        code: "custom",
        path: ["attendee_count"],
        message: "Please select at least one guest.",
      });
  });
export type RSVPInput = z.infer<typeof rsvpSchema>;
export function authorizeRSVP(
  invitation: {
    max_guests: number;
    is_active: boolean;
    expires_at: string | null;
  },
  response: RSVPInput,
  deadline: string,
  now = Date.now(),
) {
  if (
    !invitation.is_active ||
    (invitation.expires_at && Date.parse(invitation.expires_at) <= now)
  )
    throw new Error(
      "This invitation is no longer available. Please contact the couple.",
    );
  if (now > Date.parse(deadline))
    throw new Error(
      "The RSVP deadline has passed. Please contact the couple directly.",
    );
  if (
    response.attending === "yes" &&
    response.attendee_count > invitation.max_guests
  )
    throw new Error(
      `Your invitation includes ${invitation.max_guests} seats. Please adjust the guest count.`,
    );
}
