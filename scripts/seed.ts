import { createClient } from "@supabase/supabase-js";
import { generateToken, hashToken } from "../src/lib/invitations/tokens";
const url = process.env.NEXT_PUBLIC_SUPABASE_URL,
  key = process.env.SUPABASE_SERVICE_ROLE_KEY;
if (!url || !key)
  throw new Error(
    "Load .env.local with your Supabase URL and server-only service-role key.",
  );
if (process.env.ALLOW_SAMPLE_SEED !== "true")
  throw new Error(
    "Set ALLOW_SAMPLE_SEED=true only for a development Supabase project.",
  );
const client = createClient(url, key, { auth: { persistSession: false } });
async function seed() {
  for (const guest of [
    { guest_name: "Sample — Maria & Family", max_guests: 4 },
    { guest_name: "Sample — Daniel Cruz", max_guests: 1 },
  ]) {
    const token = generateToken();
    const { error } = await client
      .from("invitations")
      .insert({ ...guest, token_hash: hashToken(token) });
    if (error) throw error;
    console.log(
      `${guest.guest_name}: ${process.env.NEXT_PUBLIC_SITE_URL || "http://localhost:3000"}/invite/${token}`,
    );
  }
}
seed().catch((error) => {
  console.error(error.message);
  process.exitCode = 1;
});
