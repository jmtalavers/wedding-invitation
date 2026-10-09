export function isAllowedAdmin(
  user: { email?: string; email_confirmed_at?: string | null } | null,
  allowlist: string,
) {
  return Boolean(
    user?.email &&
    user.email_confirmed_at &&
    allowlist
      .split(",")
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean)
      .includes(user.email.toLowerCase()),
  );
}
