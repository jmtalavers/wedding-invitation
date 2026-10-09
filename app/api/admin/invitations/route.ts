import { z } from "zod";
import { getAdmin } from "@/src/lib/auth";
import { getEnv } from "@/src/lib/env";
import { serviceClient } from "@/src/lib/supabase/server";
import { generateToken, hashToken } from "@/src/lib/invitations/tokens";
import { checkOrigin, json, readBody } from "@/src/lib/http";
const createSchema = z.object({
  guest_name: z.string().trim().min(1).max(150),
  max_guests: z.number().int().min(1).max(30),
});
export async function POST(request: Request) {
  if (!(await getAdmin())) return json({ message: "Unauthorized." }, 401);
  if (!checkOrigin(request))
    return json({ message: "Request not permitted." }, 403);
  try {
    const input = createSchema.safeParse(await readBody(request));
    if (!input.success)
      return json(
        { message: "Please provide a name and between 1 and 30 seats." },
        400,
      );
    const token = generateToken();
    const { error } = await serviceClient()
      .from("invitations")
      .insert({ ...input.data, token_hash: hashToken(token) });
    if (error)
      return json({ message: "The invitation could not be created." }, 503);
    return json(
      {
        link: `${getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/invite/${token}`,
      },
      201,
    );
  } catch {
    return json({ message: "The invitation could not be created." }, 400);
  }
}
export async function PATCH(request: Request) {
  if (!(await getAdmin())) return json({ message: "Unauthorized." }, 401);
  if (!checkOrigin(request))
    return json({ message: "Request not permitted." }, 403);
  try {
    const input = z
      .discriminatedUnion("action", [
        z.object({
          action: z.literal("update"),
          id: z.string().uuid(),
          max_guests: z.number().int().min(1).max(30),
          is_active: z.boolean(),
        }),
        z.object({ action: z.literal("rotate"), id: z.string().uuid() }),
      ])
      .safeParse(await readBody(request));
    if (!input.success)
      return json({ message: "Please check the invitation details." }, 400);
    if (input.data.action === "rotate") {
      const token = generateToken();
      const { data, error } = await serviceClient()
        .from("invitations")
        .update({ token_hash: hashToken(token) })
        .eq("id", input.data.id)
        .select("id")
        .maybeSingle();
      if (error || !data)
        return json(
          { message: "The invitation link could not be replaced." },
          400,
        );
      return json({
        link: `${getEnv().NEXT_PUBLIC_SITE_URL.replace(/\/$/, "")}/invite/${token}`,
      });
    }
    const { error } = await serviceClient().rpc("update_invitation", {
      p_id: input.data.id,
      p_max_guests: input.data.max_guests,
      p_is_active: input.data.is_active,
    });
    if (error)
      return json(
        {
          message:
            error.message === "allowance_below_response"
              ? "The allowance cannot be lower than the confirmed guest count."
              : "The invitation could not be updated.",
        },
        400,
      );
    return json({ success: true });
  } catch {
    return json({ message: "The invitation could not be updated." }, 400);
  }
}
