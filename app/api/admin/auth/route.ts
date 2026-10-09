import { z } from "zod";
import { authClient } from "@/src/lib/supabase/server";
import { getEnv, isConfigured } from "@/src/lib/env";
import { isAllowedAdmin } from "@/src/lib/auth-policy";
import { checkOrigin, json, rateLimit, readBody } from "@/src/lib/http";
export async function POST(request: Request) {
  if (!checkOrigin(request))
    return json({ message: "Request not permitted." }, 403);
  if (!isConfigured())
    return json({ message: "Management is not configured." }, 503);
  try {
    if (!(await rateLimit(request, "admin-login", 8)))
      return json(
        { message: "Too many sign-in attempts. Please wait a minute." },
        429,
      );
    const data = z
      .object({
        email: z.string().email().max(254),
        password: z.string().min(8).max(256),
      })
      .safeParse(await readBody(request));
    if (!data.success)
      return json({ message: "Please enter a valid email and password." }, 400);
    const client = await authClient();
    const { data: auth, error } = await client.auth.signInWithPassword(
      data.data,
    );
    if (error || !isAllowedAdmin(auth.user, getEnv().ADMIN_EMAILS)) {
      await client.auth.signOut();
      return json(
        {
          message:
            "The email or password is incorrect, or this account does not have access.",
        },
        401,
      );
    }
    return json({ success: true });
  } catch {
    return json(
      { message: "Sign-in is temporarily unavailable. Please try again." },
      503,
    );
  }
}
export async function DELETE(request: Request) {
  if (!checkOrigin(request))
    return json({ message: "Request not permitted." }, 403);
  if (!isConfigured())
    return json({ message: "Management is not configured." }, 503);
  const { error } = await (await authClient()).auth.signOut();
  return error
    ? json({ message: "Could not sign out. Please try again." }, 503)
    : json({ success: true });
}
