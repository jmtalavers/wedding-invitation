import { test } from "node:test";
import assert from "node:assert/strict";
import {
  rsvpSchema,
  tokenSchema,
  authorizeRSVP,
} from "../src/lib/validation/rsvp";
import { generateToken, hashToken } from "../src/lib/invitations/tokens";
import { countdown, calendarStamp } from "../src/lib/dates";
import { isAllowedAdmin } from "../src/lib/auth-policy";
import { csvCell } from "../src/lib/csv";
const response = {
  attending: "yes" as const,
  attendee_count: 2,
  dietary_restrictions: "",
  message: "With love",
};
const invitation = { max_guests: 2, is_active: true, expires_at: null };
const deadline = "2027-02-01T23:59:59+08:00",
  before = Date.parse("2027-01-30T12:00:00+08:00");
test("RSVP requires a valid attendance choice and integer guest count", () => {
  assert.equal(rsvpSchema.safeParse(response).success, true);
  for (const change of [
    { attending: "maybe" },
    { attendee_count: 1.5 },
    { attendee_count: 0 },
    { attendee_count: 31 },
    { message: "x".repeat(2001) },
    { dietary_restrictions: "x".repeat(1001) },
  ])
    assert.equal(
      rsvpSchema.safeParse({ ...response, ...change }).success,
      false,
    );
});
test("guest allowance comes from the invitation", () => {
  assert.doesNotThrow(() =>
    authorizeRSVP(invitation, response, deadline, before),
  );
  assert.throws(
    () =>
      authorizeRSVP(
        invitation,
        { ...response, attendee_count: 3 },
        deadline,
        before,
      ),
    /2 seats/,
  );
});
test("disabled, expired invitations and elapsed RSVP deadline are denied", () => {
  assert.throws(
    () =>
      authorizeRSVP(
        { ...invitation, is_active: false },
        response,
        deadline,
        before,
      ),
    /no longer/,
  );
  assert.throws(
    () =>
      authorizeRSVP(
        { ...invitation, expires_at: "2027-01-01T00:00:00+08:00" },
        response,
        deadline,
        before,
      ),
    /no longer/,
  );
  assert.throws(
    () =>
      authorizeRSVP(invitation, response, deadline, Date.parse(deadline) + 1),
    /deadline/,
  );
});
test("tokens are random 256-bit values and are stored only as hashes", () => {
  const first = generateToken(),
    second = generateToken();
  assert.notEqual(first, second);
  assert.equal(tokenSchema.safeParse(first).success, true);
  assert.notEqual(first, hashToken(first));
  assert.equal(hashToken(first).length, 64);
  for (const token of ["Maria", "1", "", "a".repeat(63), "z".repeat(64)])
    assert.equal(tokenSchema.safeParse(token).success, false);
});
test("countdown uses the Manila offset and clamps at zero", () => {
  const target = "2027-02-20T15:00:00+08:00";
  assert.deepEqual(countdown(target, Date.parse("2027-02-19T05:58:57Z")), {
    days: 1,
    hours: 1,
    minutes: 1,
    seconds: 3,
    complete: false,
  });
  assert.equal(
    countdown(target, Date.parse("2027-02-20T07:00:00Z")).complete,
    true,
  );
  assert.equal(
    countdown(target, Date.parse("2027-02-21T07:00:00Z")).seconds,
    0,
  );
  assert.equal(calendarStamp(target), "20270220T070000Z");
});
test("admin access requires an allowlisted, verified user", () => {
  assert.equal(isAllowedAdmin(null, "admin@example.com"), false);
  assert.equal(
    isAllowedAdmin(
      { email: "guest@example.com", email_confirmed_at: "now" },
      "admin@example.com",
    ),
    false,
  );
  assert.equal(
    isAllowedAdmin({ email: "admin@example.com" }, "admin@example.com"),
    false,
  );
  assert.equal(
    isAllowedAdmin(
      { email: "ADMIN@example.com", email_confirmed_at: "now" },
      " admin@example.com ",
    ),
    true,
  );
});
test("CSV escapes quotes and spreadsheet formulas", () => {
  assert.equal(csvCell('Hi, "you"'), '"Hi, ""you"""');
  assert.equal(csvCell("=1+2"), '"\'=1+2"');
  assert.equal(csvCell("  @SUM(1)"), '"\'  @SUM(1)"');
});
