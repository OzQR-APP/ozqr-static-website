import { expect, test } from "@playwright/test";

const APP_STORE = "https://apps.apple.com/us/app/ozqr/id6503078632";
const GOOGLE_PLAY = "https://play.google.com/store/apps/details?id=com.ai360.qrapp";

test.describe("home page", () => {
  test("English home renders hero, store links, footer and SEO tags", async ({ page }) => {
    await page.goto("/en/");
    await expect(page).toHaveTitle("OZQR PAYMENTS WEBSITE");
    await expect(page.locator("html")).toHaveAttribute("lang", "en");
    await expect(page.getByRole("heading", { level: 1 })).toContainText("Experience Seamless QR Payments in Australia");
    await expect(page.locator(`a[href="${APP_STORE}"]`)).toHaveCount(2);
    await expect(page.locator(`a[href="${GOOGLE_PLAY}"]`)).toHaveCount(2);
    await expect(page.locator('link[rel="canonical"]')).toHaveAttribute("href", "https://ozqr.au/en/");
    await expect(page.locator('meta[name="description"]')).toHaveAttribute("content", /QR payment/);
    await expect(page.getByRole("link", { name: "Privacy Policy" })).toHaveAttribute("href", "/privacy-policy/");
  });

  test("Arabic home is right-to-left with matching footer links", async ({ page }) => {
    await page.goto("/ar/");
    await expect(page.locator("html")).toHaveAttribute("dir", "rtl");
    await expect(page.getByRole("button", { name: /Language: Arabic/ })).toBeVisible();
    await expect(page.getByRole("link", { name: "سياسة الخصوصية" })).toHaveAttribute("href", "/privacy-policy/");
    await expect(page.getByRole("link", { name: "اتفاقية المستخدم" })).toHaveAttribute("href", "/user-agreement/");
    await expect(page.locator("footer")).not.toContainText("لوريم");
  });

  test("never asks for geolocation or shows a browser dialog", async ({ page }) => {
    const dialogs: string[] = [];
    page.on("dialog", (d) => { dialogs.push(d.message()); void d.dismiss(); });
    await page.goto("/en/");
    await page.waitForLoadState("networkidle");
    expect(dialogs).toEqual([]);
  });

  test("language picker switches to Arabic and remembers the choice", async ({ page }) => {
    await page.goto("/en/");
    await page.getByRole("button", { name: /Language: English/ }).click();
    await page.getByRole("button", { name: /Arabic/ }).click();
    await expect(page).toHaveURL(/\/ar\/$/);
    expect(await page.evaluate(() => localStorage.getItem("selectedLanguage"))).toBe("Arabic");

    await page.goto("/");
    await expect(page).toHaveURL(/\/ar\/$/);
  });
});

test("language picker works with the keyboard only", async ({ page, isMobile }) => {
  test.skip(isMobile, "keyboard flow is desktop-only");
  await page.goto("/en/");
  const trigger = page.getByRole("button", { name: /Language: English/ });
  await trigger.focus();
  await page.keyboard.press("Enter");
  await expect(trigger).toHaveAttribute("aria-expanded", "true");
  await page.keyboard.press("Tab"); // English
  await page.keyboard.press("Tab"); // Arabic
  await expect(page.getByRole("button", { name: /Arabic/ })).toBeFocused();
  await page.keyboard.press("Enter");
  await expect(page).toHaveURL(/\/ar\/$/);
});

test("store badges are single links (no nested buttons)", async ({ page }) => {
  await page.goto("/en/");
  await expect(page.locator("a button, button a")).toHaveCount(0);
});

test.describe("redirects", () => {
  test("bare domain forwards to English by default", async ({ page }) => {
    await page.goto("/");
    await expect(page).toHaveURL(/\/en\/$/);
  });

  test("old regional URLs forward to the published locale", async ({ page }) => {
    await page.goto("/en-AU/");
    await expect(page).toHaveURL(/\/en\/$/);
    await page.goto("/ar-SA/");
    await expect(page).toHaveURL(/\/ar\/$/);
  });

  test("unknown pages return 404", async ({ request }) => {
    const response = await request.get("/does-not-exist/");
    expect(response.status()).toBe(404);
  });
});

test.describe("legal pages", () => {
  const docs = [
    { path: "/privacy-policy/", title: "PRIVACY POLICY", text: "AI360 PTY LTD" },
    { path: "/user-agreement/", title: "USER AGREEMENT", text: "This Agreement" },
    { path: "/acceptable-user-policy/", title: "ACCEPTABLE USE POLICY", text: "Last update" },
  ];

  for (const doc of docs) {
    test(`${doc.path} ships its full text in the static HTML`, async ({ page, request }) => {
      const html = await (await request.get(doc.path)).text();
      expect(html).toContain(doc.text);

      await page.goto(doc.path);
      await expect(page).toHaveTitle(`OZQR PAYMENTS WEBSITE | ${doc.title}`);
      await expect(page.getByRole("heading", { level: 1 })).toHaveText(doc.title);
      await expect(page.locator(".legal-content")).not.toContainText("**");
    });
  }
});

test.describe("account deletion", () => {
  test("opens the request modal, focuses it, and restores focus on Escape", async ({ page }) => {
    await page.goto("/account-deletion/");
    await expect(page.getByRole("heading", { level: 1 })).toHaveText("Do you want to delete your account?");
    const trigger = page.getByRole("button", { name: "Yes, I'm sure" });
    await trigger.click();
    const dialog = page.getByRole("dialog");
    await expect(dialog).toBeVisible();
    await expect(dialog).toBeFocused();
    await expect(dialog.getByRole("link", { name: "Terms & Conditions" })).toHaveAttribute("href", "/user-agreement/");
    await page.keyboard.press("Escape");
    await expect(dialog).toBeHidden();
    await expect(trigger).toBeFocused();
  });

  test("close button dismisses the modal", async ({ page }) => {
    await page.goto("/account-deletion/");
    await page.getByRole("button", { name: "Yes, I'm sure" }).click();
    await page.getByRole("dialog").getByRole("button", { name: "Close" }).click();
    await expect(page.getByRole("dialog")).toBeHidden();
  });

  test("embeds the Tally form when configured, otherwise explains it is unavailable", async ({ page }) => {
    await page.goto("/account-deletion/");
    await page.getByRole("button", { name: "Yes, I'm sure" }).click();
    const dialog = page.getByRole("dialog");
    const frame = dialog.locator("iframe");
    if (process.env.NEXT_PUBLIC_TALLY_ACCOUNT_DELETION_FORM_ID) {
      await expect(frame).toHaveAttribute("src", /^https:\/\/tally\.so\/embed\/[A-Za-z0-9]+\?/);
      await expect(frame).toHaveAttribute("sandbox", /allow-forms/);
    } else {
      await expect(frame).toHaveCount(0);
      await expect(dialog.getByRole("alert")).toContainText("temporarily unavailable");
    }
  });
});

test.describe("static files", () => {
  test("sitemap, robots and CNAME are published", async ({ request }) => {
    expect(await (await request.get("/sitemap.xml")).text()).toContain("https://ozqr.au/privacy-policy/");
    expect(await (await request.get("/robots.txt")).text()).toContain("Sitemap: https://ozqr.au/sitemap.xml");
    expect((await (await request.get("/CNAME")).text()).trim()).toBe("ozqr.au");
  });
});
