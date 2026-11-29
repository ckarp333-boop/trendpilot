import { expect, test } from "@playwright/test";

const captured = "2026-11-25T10:00:00.000Z";
const today = new Date();
const mondayOffset = (today.getDay() + 6) % 7;
const saturdayThisWeek = new Date(today.getFullYear(), today.getMonth(), today.getDate() - mondayOffset + 5);
const scheduledSaturday = [
  saturdayThisWeek.getFullYear(),
  String(saturdayThisWeek.getMonth() + 1).padStart(2, "0"),
  String(saturdayThisWeek.getDate()).padStart(2, "0"),
].join("-");
const calendarEntry = {
  id: "qa-entry",
  trendId: "qa-trend",
  trendTitle: "QA test trend",
  trendUrl: "https://www.youtube.com/watch?v=qa-trend",
  categoryName: "Pets & Animals",
  trendCapturedAt: captured,
  concept: {
    hook: "QA bakery post",
    caption: "Original caption.",
    visualIdea: "A simple bakery photo.",
    hashtags: ["#yyc"],
    platform: "Instagram",
    postingWindow: "Saturday 8:00-10:00 AM",
  },
  scheduledDate: scheduledSaturday,
  createdAt: captured,
};

test("security response headers are present on application pages", async ({ page }) => {
  const response = await page.goto("/");
  expect(response).not.toBeNull();
  const headers = response!.headers();
  expect(headers["content-security-policy"]).toContain("default-src 'self'");
  expect(headers["x-content-type-options"]).toBe("nosniff");
  expect(headers["x-frame-options"]).toBe("DENY");
  expect(headers["referrer-policy"]).toBe("strict-origin-when-cross-origin");
  expect(headers["permissions-policy"]).toContain("camera=()");
});

test("main navigation fits a 375px mobile viewport without horizontal page overflow", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/");
  await expect(page.getByRole("navigation", { name: "Main" }).getByRole("link", { name: "Calendar" })).toBeVisible();
  expect(await page.evaluate(() => document.documentElement.scrollWidth <= window.innerWidth)).toBe(true);
});

test("invalid metrics stay visible with a clear message and do not overwrite valid totals", async ({ page }) => {
  await page.addInitScript((entry) => {
    localStorage.setItem("trendpilot.calendar.v1", JSON.stringify([entry]));
    localStorage.setItem("trendpilot.metrics.v1", JSON.stringify({ enabled: {}, values: { [entry.id]: { impressions: 100 } } }));
  }, calendarEntry);
  await page.goto("/metrics");
  const input = page.getByLabel('Attention for "QA bakery post"');
  await input.fill("2.7");
  await expect(input).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Enter a whole number from 0 to 1,000,000,000.")).toBeVisible();
  await expect(page.getByRole("list", { name: "Totals" })).toContainText("100");
});

test("a saved calendar post can be edited", async ({ page }) => {
  await page.addInitScript((entry) => localStorage.setItem("trendpilot.calendar.v1", JSON.stringify([entry])), calendarEntry);
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Edit post" }).click();
  await page.getByLabel("Caption").fill("Updated caption.");
  await page.getByRole("button", { name: "Save edit" }).click();
  await page.getByText("Caption & visual").click();
  await expect(page.getByText("Updated caption.")).toBeVisible();
});

test("cancelling a calendar edit discards the typed changes", async ({ page }) => {
  await page.addInitScript((entry) => localStorage.setItem("trendpilot.calendar.v1", JSON.stringify([entry])), calendarEntry);
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Edit post" }).click();
  await page.getByLabel("Caption").fill("Unsaved typing.");
  await page.getByRole("button", { name: "Cancel" }).click();
  await page.getByRole("button", { name: "Edit post" }).click();
  await expect(page.getByLabel("Caption")).not.toHaveValue("Unsaved typing.");
});

test("moving a calendar post to another week says where it went", async ({ page }) => {
  await page.addInitScript((entry) => localStorage.setItem("trendpilot.calendar.v1", JSON.stringify([entry])), calendarEntry);
  const [y, m, d] = scheduledSaturday.split("-").map(Number);
  const nextWeek = new Date(y, m - 1, d + 7);
  const nextWeekIso = [nextWeek.getFullYear(), String(nextWeek.getMonth() + 1).padStart(2, "0"), String(nextWeek.getDate()).padStart(2, "0")].join("-");
  await page.goto("/calendar");
  await page.getByRole("button", { name: "Edit post" }).click();
  await page.getByLabel("Post date").fill(nextWeekIso);
  await page.getByRole("button", { name: "Save edit" }).click();
  await expect(page.getByRole("status").filter({ hasText: "Moved" })).toBeVisible();
  await page.getByRole("button", { name: "Go to that week" }).click();
  await expect(page.getByRole("button", { name: "Edit post" })).toBeVisible();
});

test("profile validation points to the field with plain-language guidance", async ({ page }) => {
  await page.goto("/profile");
  await page.getByLabel("Business name").fill("");
  await page.getByRole("button", { name: "Save profile" }).click();
  await expect(page.getByLabel("Business name")).toHaveAttribute("aria-invalid", "true");
  await expect(page.getByText("Business name is required.")).toBeVisible();
  await expect(page.getByText(/Too small|expected string/)).toHaveCount(0);
});

test("a cached trend opens directly and returns to the dashboard", async ({ page }) => {
  await page.goto("/");
  const trendLink = page.locator('a[href^="/trends/"]').first();
  await expect(trendLink).toBeVisible();
  const path = await trendLink.getAttribute("href");
  expect(path).toBeTruthy();
  await page.goto(path!);
  await expect(page.getByRole("heading", { level: 1 })).toBeVisible();
  await page.getByRole("link", { name: "Back to dashboard" }).click();
  await expect(page.getByRole("heading", { name: "Dashboard" })).toBeVisible();
});
