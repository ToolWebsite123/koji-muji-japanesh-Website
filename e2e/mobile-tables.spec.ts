import { expect, test } from "@playwright/test";

// Owner rule (2026-12-21): no table box may scroll sideways on a phone.
// Every page that renders a <table> (content tables, legal tables, the
// /tanjoubi 12x12 compatibility table) is checked at 375px: the page
// itself must not overflow, and every table / .table-scroll container
// must fit its own width (scrollWidth <= clientWidth).
const TABLE_PAGES = [
  "/",
  "/aisho",
  "/calendar",
  "/fukuen",
  "/kataomoi",
  "/love-type",
  "/omikuji-junban",
  "/print",
  "/season",
  "/shinnen",
  "/signs",
  "/signs/line",
  "/signs/shokuba",
  "/soulmate",
  "/tanjoubi",
  "/tarot",
  "/words",
  "/about",
  "/about-mikuji",
  "/privacy",
  "/external",
];

test("mobile 375px: no page or table scrolls sideways", async ({ page }) => {
  await page.setViewportSize({ width: 375, height: 812 });
  for (const path of TABLE_PAGES) {
    await page.goto(path);
    const report = await page.evaluate(() => {
      const boxes = [...document.querySelectorAll("table, .table-scroll")].map(
        (el) => ({
          tag: el.tagName.toLowerCase(),
          cls: el.className,
          clientWidth: el.clientWidth,
          scrollWidth: el.scrollWidth,
          visible: el.getClientRects().length > 0,
        }),
      );
      return {
        innerWidth: window.innerWidth,
        docScrollWidth: document.documentElement.scrollWidth,
        bodyScrollWidth: document.body.scrollWidth,
        boxes,
      };
    });
    expect(report.docScrollWidth, `${path} document overflow`).toBeLessThanOrEqual(
      report.innerWidth,
    );
    expect(report.bodyScrollWidth, `${path} body overflow`).toBeLessThanOrEqual(
      report.innerWidth,
    );
    for (const box of report.boxes) {
      if (!box.visible) continue; // e.g. desktop-only 12x12 table on phones
      expect(
        box.scrollWidth,
        `${path} <${box.tag} class="${box.cls}"> scrolls sideways`,
      ).toBeLessThanOrEqual(box.clientWidth);
    }
  }
});

test("/tanjoubi compatibility: cards on mobile, 12x12 table on desktop", async ({
  page,
}) => {
  await page.setViewportSize({ width: 375, height: 812 });
  await page.goto("/tanjoubi");
  // The wide table is not shown on a phone; the sign picker is.
  await expect(page.locator("table")).toBeHidden();
  await expect(page.getByText("あなたの星座を選ぶ")).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "牡羊座との相性" }),
  ).toBeVisible();

  await page.waitForFunction(() =>
    Object.keys(document.querySelector("button")!).some((k) =>
      k.startsWith("__react"),
    ),
  );
  const cancer = page.getByRole("button", { name: "蟹座", exact: true });
  await cancer.click();
  await expect(cancer).toHaveAttribute("aria-pressed", "true");
  await expect(
    page.getByRole("heading", { name: "蟹座との相性" }),
  ).toBeVisible();
  await expect(
    page.getByRole("heading", { name: "牡羊座との相性" }),
  ).toBeHidden();
  // Cancer (water): ◎ same element, ○ earth, △ fire/air — grouped cards.
  const section = page.locator('section[aria-label="蟹座との相性"]');
  await expect(section).toContainText("空気が合いやすい組み合わせ");
  await expect(section).toContainText("蠍座");
  await expect(section).toContainText("相性の良い組み合わせ");
  await expect(section).toContainText("牡牛座");
  await expect(section).toContainText("違いから学び合える組み合わせ");
  await expect(section).toContainText("牡羊座");

  // Desktop keeps the full table and hides the picker.
  await page.setViewportSize({ width: 1280, height: 900 });
  await expect(page.locator("table")).toBeVisible();
  await expect(page.locator("table tbody tr")).toHaveCount(12);
  await expect(page.getByText("あなたの星座を選ぶ")).toBeHidden();
});
