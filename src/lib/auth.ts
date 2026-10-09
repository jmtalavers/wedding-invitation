import "server-only";
import { getEnv, isConfigured } from "./env";
import { authClient } from "./supabase/server";
import { isAllowedAdmin } from "./auth-policy";
export async function getAdmin() {
  if (!isConfigured()) return null;
  const client = await authClient();
  const {
    data: { user },
    error,
  } = await client.auth.getUser();
  if (error || !isAllowedAdmin(user, getEnv().ADMIN_EMAILS)) return null;
  return user;
}
