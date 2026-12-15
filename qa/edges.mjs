import { choose } from "./choose.mjs";
import { chromium } from "playwright";
import assert from "node:assert/strict";
const browser = await chromium.launch();
try {
  const page = await browser.newPage();
  page.setDefaultTimeout(5000);
  const root = "http://127.0.0.1:8767/";
  await page.goto(root);
  await page.locator("main h1").waitFor();
  await page.emulateMedia({ colorScheme: "dark" });
  assert.equal(
    await page
      .locator("body")
      .evaluate((el) => getComputedStyle(el).backgroundColor),
    "rgb(15, 17, 23)",
  );
  await page.locator('a[href*="phase=3"]').click();
  await page.locator("#phase3").waitFor();
  await page.locator("#phase3 > summary").click();
  await page.locator("#T15").waitFor({ state: "hidden" });
  await page.locator("#phase3 > summary").click();
  await page.locator("#T15 summary").focus();
  await page.keyboard.press("Enter");
  await page.locator("#T15 textarea").waitFor();
  await page.getByText("Pin next").filter({ visible: true }).click();
  await choose(page, "T15 status", "Blocked");
  await page.goto(root);
  await page.getByText("Pinned task").waitFor();
  await page.goto(root + "evidence/#C01");
  await choose(page, "C01 status", "Verified");
  await page.locator("#C01 textarea").fill("source");
  await page.getByText("1 / 15").waitFor();
  await page.locator("#C01 textarea").fill(" ");
  await page.getByText("0 / 15").waitFor();
  await page.evaluate(() => {
    let s = JSON.parse(localStorage.getItem("springpath:v1"));
    for (let i = 1; i <= 39; i++)
      s.work["T" + String(i).padStart(2, "0")] = { status: "Done", note: "" };
    localStorage.setItem("springpath:v1", JSON.stringify(s));
  });
  await page.goto(root);
  await page.getByText("0h", { exact: true }).waitFor();
  await page.getByText("Roadmap complete", { exact: false }).waitFor();
  await page.evaluate(() => localStorage.setItem("springpath:v1", "{"));
  await page.reload();
  await page.locator("main [role=alert]").waitFor();
  await page.getByLabel("Weekly capacity").press("Home");
  assert.equal(
    await page.evaluate(() => localStorage.getItem("springpath:v1")),
    "{",
  );
  console.log("edge checks passed");
} finally {
  await browser.close();
}
