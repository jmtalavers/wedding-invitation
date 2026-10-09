import "server-only";
import { serviceClient } from "./supabase/server";
import { hashToken } from "./invitations/tokens";
export function json(data: unknown, status = 200) {
  return Response.json(data, {
    status,
    headers: {
      "Cache-Control": "no-store",
      "X-Robots-Tag": "noindex, nofollow",
    },
  });
}
export function checkOrigin(request: Request) {
  return request.headers.get("origin") === new URL(request.url).origin;
}
export async function readBody(request: Request): Promise<unknown> {
  if (!request.headers.get("content-type")?.includes("application/json"))
    throw new Error("Please send a JSON request.");
  const reader = request.body?.getReader();
  if (!reader) throw new Error("Please provide your response.");
  let bytes = 0;
  const chunks: Uint8Array[] = [];
  while (true) {
    const part = await reader.read();
    if (part.done) break;
    bytes += part.value.byteLength;
    if (bytes > 16384) {
      await reader.cancel();
      throw new Error("Your response is too long.");
    }
    chunks.push(part.value);
  }
  return JSON.parse(Buffer.concat(chunks).toString("utf8"));
}
export async function rateLimit(request: Request, scope: string, limit = 20) {
  // Vercel overwrites this header at the edge. Do not trust arbitrary forwarded headers off Vercel.
  const identity = process.env.VERCEL
    ? request.headers.get("x-vercel-forwarded-for")?.split(",")[0]?.trim() ||
      "unknown"
    : "local";
  const { data, error } = await serviceClient().rpc("consume_rate_limit", {
    p_key: hashToken(`${scope}:${identity}`),
    p_limit: limit,
  });
  if (error)
    throw new Error(
      "We couldn’t reach our invitation service. Please try again shortly.",
    );
  return data === true;
}
