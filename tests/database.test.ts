import { test, before, after } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { PGlite } from "@electric-sql/pglite";
const db = new PGlite();
const hash = "a".repeat(64),
  invalid = "b".repeat(64);
before(async () => {
  await db.exec(
    "create role anon; create role authenticated; create role service_role bypassrls; grant usage on schema public to service_role,anon,authenticated;",
  );
  await db.exec(
    readFileSync("supabase/migrations/202610090001_wedding.sql", "utf8"),
  );
  await db.query(
    "insert into invitations(guest_name,token_hash,max_guests) values ('Maria & Family',$1,3)",
    [hash],
  );
});
after(async () => {
  await db.close();
});
const submit = (
  token = hash,
  count = 2,
  attending = true,
  deadline = "2099-01-01T00:00:00Z",
) =>
  db.query("select submit_rsvp($1,$2,$3,$4,$5,$6)", [
    token,
    attending,
    count,
    "Vegetarian",
    "With love",
    deadline,
  ]);
test("SQL rejects invalid invitation tokens", async () => {
  await assert.rejects(() => submit(invalid), /invitation_invalid/);
});
test("SQL enforces invitation allowance even when called directly", async () => {
  await assert.rejects(() => submit(hash, 4), /guest_limit/);
  await assert.rejects(() => submit(hash, 0), /guest_limit/);
});
test("SQL enforces the RSVP deadline", async () => {
  await assert.rejects(
    () => submit(hash, 2, true, "2000-01-01T00:00:00Z"),
    /deadline_passed/,
  );
});
test("duplicate submissions update a single response", async () => {
  await submit();
  await submit(hash, 3);
  const { rows } = await db.query<{ count: number; attendee_count: number }>(
    "select count(*)::integer as count,max(attendee_count) as attendee_count from rsvp_responses",
  );
  assert.equal(rows[0].count, 1);
  assert.equal(rows[0].attendee_count, 3);
});
test("SQL rejects an allowance below a confirmed guest count", async () => {
  await assert.rejects(
    () =>
      db.query(
        "select update_invitation(id,1,true) from invitations where token_hash=$1",
        [hash],
      ),
    /allowance_below_response/,
  );
});
test("a decline updates the existing reply to zero attendees", async () => {
  await submit(hash, 0, false);
  const { rows } = await db.query<{
    attending: boolean;
    attendee_count: number;
  }>("select attending,attendee_count from rsvp_responses");
  assert.equal(rows.length, 1);
  assert.equal(rows[0].attending, false);
  assert.equal(rows[0].attendee_count, 0);
});
test("disabled and expired invitations cannot submit", async () => {
  await db.query("update invitations set is_active=false where token_hash=$1", [
    hash,
  ]);
  await assert.rejects(() => submit(), /invitation_invalid/);
  await db.query(
    "update invitations set is_active=true,expires_at='2000-01-01' where token_hash=$1",
    [hash],
  );
  await assert.rejects(() => submit(), /invitation_invalid/);
  await db.query("update invitations set expires_at=null where token_hash=$1", [
    hash,
  ]);
});
test("database rate limiting shares and enforces a fixed window", async () => {
  for (let i = 0; i < 3; i++) {
    const { rows } = await db.query<{ consume_rate_limit: boolean }>(
      "select consume_rate_limit('test-key',2)",
    );
    assert.equal(rows[0].consume_rate_limit, i < 2);
  }
  await db.exec(
    "update rate_limits set window_start=now()-interval '2 minutes'",
  );
  const { rows } = await db.query<{ consume_rate_limit: boolean }>(
    "select consume_rate_limit('test-key',2)",
  );
  assert.equal(rows[0].consume_rate_limit, true);
});
test("anonymous and authenticated clients cannot read private tables or invoke service functions", async () => {
  for (const role of ["anon", "authenticated"]) {
    await db.exec(`set role ${role}`);
    for (const table of ["invitations", "rsvp_responses", "rate_limits"])
      await assert.rejects(
        () => db.query(`select * from ${table}`),
        /permission denied/,
      );
    await assert.rejects(() => submit(), /permission denied/);
    await assert.rejects(
      () => db.query("select consume_rate_limit('x',100)"),
      /permission denied/,
    );
    await db.exec("reset role");
  }
});
test("RLS is enabled on all private tables", async () => {
  const { rows } = await db.query<{ relrowsecurity: boolean }>(
    "select relrowsecurity from pg_class where relname in ('invitations','rsvp_responses','rate_limits')",
  );
  assert.equal(rows.length, 3);
  assert.ok(rows.every((row) => row.relrowsecurity));
});
