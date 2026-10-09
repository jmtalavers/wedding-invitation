import "server-only";
import { z } from "zod";
const schema = z.object({
  NEXT_PUBLIC_SUPABASE_URL: z.string().url(),
  NEXT_PUBLIC_SUPABASE_ANON_KEY: z.string().min(10),
  SUPABASE_SERVICE_ROLE_KEY: z.string().min(10),
  ADMIN_EMAILS: z.string().min(3),
  NEXT_PUBLIC_SITE_URL: z.string().url(),
});
export function getEnv() {
  const parsed = schema.safeParse(process.env);
  if (!parsed.success)
    throw new Error(
      "Wedding services are not configured. Please contact the couple.",
    );
  return parsed.data;
}
export function isConfigured() {
  return schema.safeParse(process.env).success;
}
