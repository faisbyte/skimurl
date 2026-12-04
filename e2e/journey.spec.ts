import { expect, test } from "@playwright/test";

const LONG_URL = "https://example.com/articles/2026/how-we-measure-link-clicks";

test("a visitor signs up, shortens a link and sees its click", async ({
  page,
  request,
}) => {
  const username = `e2e${Date.now()}`;

  // Landing page: paste a link as a guest
  await page.goto("/");
  await page.getByLabel("Long link").fill(LONG_URL);
  await page.getByRole("button", { name: "Shorten" }).click();

  // Sign up, then land on the dashboard with the link pre-filled
  await expect(page).toHaveURL(/\/signup\?url=/);
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByLabel("Long link")).toHaveValue(LONG_URL);

  // Shorten it with a custom alias
  const alias = `e2e-${Date.now()}`;
  await page.getByRole("button", { name: "Add custom alias" }).click();
  await page.getByLabel("Custom alias").fill(alias);
  await page.getByRole("button", { name: "Shorten" }).click();
  await expect(page.getByRole("status")).toContainText(alias);
  await expect(
    page.getByRole("link", { name: `Stats for ${alias}` }),
  ).toBeVisible();

  // Following the short link redirects and counts a click
  const response = await request.get(`/${alias}`, {
    maxRedirects: 0,
    headers: { referer: "https://news.ycombinator.com/item?id=1" },
  });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe(LONG_URL);

  // The stats page shows it
  await page.getByRole("link", { name: `Stats for ${alias}` }).click();
  await expect(page.getByText("news.ycombinator.com")).toBeVisible();
  await expect(page.getByText("All time").locator("..")).toContainText("1");
});

test("an unknown short link shows the not found page", async ({ page }) => {
  const response = await page.goto("/this-does-not-exist");
  expect(response?.status()).toBe(404);
  await expect(
    page.getByRole("heading", { name: "This link doesn’t go anywhere" }),
  ).toBeVisible();
});

test("the dashboard requires signing in", async ({ page }) => {
  await page.goto("/dashboard");
  await expect(page).toHaveURL(/\/login/);
});

test("a stats page requires signing in", async ({ page }) => {
  await page.goto("/dashboard/links/1");
  await expect(page).toHaveURL(/\/login/);
});

test("the landing page has no stack credit in the footer", async ({ page }) => {
  await page.goto("/");
  await expect(
    page.getByRole("heading", {
      name: "Short links that tell you who clicked",
    }),
  ).toBeVisible();
  await expect(page.getByText("built with the T3 stack")).toHaveCount(0);
});

test("the site has the ticket-stub favicon", async ({ page, request }) => {
  await page.goto("/");
  const href = await page
    .locator('link[rel="icon"][type="image/svg+xml"]')
    .getAttribute("href");
  expect(href).toBeTruthy();

  const svg = await request.get(href!);
  expect(svg.status()).toBe(200);
  expect(await svg.text()).toContain("#c2410c");

  const ico = await request.get("/favicon.ico");
  expect(ico.status()).toBe(200);
  expect(ico.headers()["content-type"]).toContain("image/");
  // The old file was create-t3-app's default icon
  expect((await ico.body()).length).not.toBe(15406);

  const apple = await page
    .locator('link[rel="apple-touch-icon"]')
    .getAttribute("href");
  expect((await request.get(apple!)).status()).toBe(200);
});
