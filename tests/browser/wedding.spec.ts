import { test, expect } from "@playwright/test";
for (const width of [320, 375, 390, 430, 768, 1024, 1440])
  test(`invitation fits ${width}px`, async ({ page }) => {
    await page.setViewportSize({ width, height: 900 });
    await page.goto("/");
    await expect(
      page.getByRole("button", { name: "OPEN OUR INVITATION" }),
    ).toBeVisible();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
    await page.locator("#rsvp").scrollIntoViewIfNeeded();
    expect(
      await page.evaluate(
        () => document.documentElement.scrollWidth <= window.innerWidth,
      ),
    ).toBe(true);
  });
test("opening, FAQ, music and gallery are usable", async ({ page }) => {
  await page.goto("/");
  await page.getByRole("button", { name: "OPEN OUR INVITATION" }).click();
  await expect(page.locator("#hero-heading")).toBeVisible();
  await page.getByText("What should I wear?", { exact: true }).click();
  await expect(
    page.getByText("Our dress code is garden formal.", { exact: false }),
  ).toBeVisible();
  await page
    .getByRole("button", { name: /View photo:/ })
    .first()
    .click();
  await expect(page.getByRole("dialog")).toBeVisible();
  await page.keyboard.press("ArrowRight");
  await expect(page.locator(".lightbox-caption")).toContainText("2 / 5");
  await page.keyboard.press("Escape");
  await expect(page.getByRole("dialog")).not.toBeVisible();
  await page.getByRole("button", { name: "Play background music" }).click();
  await expect(
    page.getByRole("button", { name: "Pause background music" }),
  ).toBeVisible();
});
test("reduced motion still opens the invitation", async ({ page }) => {
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.goto("/");
  await page.getByRole("button", { name: "OPEN OUR INVITATION" }).click();
  await expect(page.locator("#hero-heading")).toBeVisible();
});
test("public RSVP requires a private invitation", async ({ page }) => {
  await page.goto("/#rsvp");
  await expect(
    page.getByText("A personal invitation,", { exact: false }),
  ).toBeVisible();
  await expect(page.locator(".rsvp-form")).toHaveCount(0);
});
test("admin and export reject unauthenticated requests", async ({
  page,
  request,
}) => {
  await page.goto("/admin/rsvp");
  await expect(page).toHaveURL(/\/admin\/login/);
  expect((await request.get("/api/admin/export")).status()).toBe(401);
  expect(
    (
      await request.post("/api/admin/invitations", {
        data: { guest_name: "Test", max_guests: 1 },
      })
    ).status(),
  ).toBe(401);
});
test("calendar contains the correct Manila time expressed in UTC", async ({
  request,
}) => {
  const response = await request.get("/api/calendar");
  expect(response.status()).toBe(200);
  const text = await response.text();
  expect(text).toContain("DTSTART:20270220T070000Z");
  expect(text).toContain("DTEND:20270220T140000Z");
});
test("personal pages have noindex and do not leak a guest name", async ({
  page,
}) => {
  await page.goto("/invite/not-a-valid-token");
  await expect(page.locator('meta[name="robots"]')).toHaveAttribute(
    "content",
    /noindex/,
  );
  await expect(page.locator("h1")).toContainText(/invitation/);
});
