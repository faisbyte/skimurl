import { expect, test } from "@playwright/test";

const LONG_URL = "https://example.com/articles/2026/how-we-measure-link-clicks";

test("a member signs up, shortens a link with an alias and sees its click", async ({
  page,
  request,
}) => {
  const username = `e2e${Date.now()}`;

  // Sign up with a link carried in the URL, then land on a pre-filled dashboard
  await page.goto(`/signup?url=${encodeURIComponent(LONG_URL)}`);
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

test("a guest shortens without an account, then claims the link by signing up", async ({
  page,
  request,
}) => {
  const url = `https://example.com/guest/${Date.now()}`;

  // Shorten on the landing page without signing in
  await page.goto("/");
  await expect(
    page.getByRole("button", { name: "Add custom alias" }),
  ).toHaveCount(0);
  await page.getByLabel("Long link").fill(url);
  await page.getByRole("button", { name: "Shorten" }).click();

  const result = page.getByRole("status");
  await expect(result).toBeVisible();
  const slug = (await result
    .locator("[data-short-link] .text-ember")
    .textContent())!;
  expect(slug).toMatch(/^[A-Za-z0-9]{7}$/);
  await expect(page.getByText(/see who clicks it/i)).toBeVisible();

  // The short link works straight away and counts the visit
  const response = await request.get(`/${slug}`, { maxRedirects: 0 });
  expect(response.status()).toBe(307);
  expect(response.headers().location).toBe(url);

  // Create an account from the prompt; the link joins the dashboard
  await page.getByRole("link", { name: "Create an account" }).click();
  await page.getByLabel("Username").fill(`guest${Date.now()}`);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("status")).toHaveText(
    "Added 1 link you shortened before signing in",
  );

  const row = page.getByRole("row").filter({ hasText: slug });
  await expect(row).toBeVisible();
  await expect(row.getByRole("cell").nth(2)).toHaveText("1");
});

test("guest links are claimed by signing in to an existing account", async ({
  browser,
}) => {
  const username = `existing${Date.now()}`;
  const page = await (await browser.newContext()).newPage();
  await page.goto("/signup");
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Create account" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await page.getByRole("button", { name: "Sign out" }).click();
  await expect(page).toHaveURL(/\/$/);

  await page.getByLabel("Long link").fill("https://example.com/later");
  await page.getByRole("button", { name: "Shorten" }).click();
  const slug = (await page
    .getByRole("status")
    .locator("[data-short-link] .text-ember")
    .textContent())!;

  await page.getByRole("link", { name: "sign in", exact: true }).click();
  await page.getByLabel("Username").fill(username);
  await page.getByLabel("Password").fill("password123");
  await page.getByRole("button", { name: "Sign in" }).click();
  await expect(page).toHaveURL(/\/dashboard/);
  await expect(page.getByRole("row").filter({ hasText: slug })).toBeVisible();
});
