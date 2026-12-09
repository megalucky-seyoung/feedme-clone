import { expect, test } from "@playwright/test";

test("홈 화면이 열리고 서비스 이름과 주소 입력란이 보인다", async ({ page }) => {
  await page.goto("/");

  await expect(page).toHaveTitle("feedme");
  await expect(page.getByRole("heading", { level: 1 })).toHaveText("feedme");
  await expect(page.getByRole("textbox", { name: "웹 페이지 URL" })).toBeVisible();
});
