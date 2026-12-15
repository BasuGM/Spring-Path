import { chromium, webkit, firefox } from "playwright";
import assert from "node:assert/strict";
const base = `http://127.0.0.1:${process.env.PORT || 8767}${process.env.BASE_PATH || ""}/`;
for (const engine of process.env.CHROMIUM_ONLY
  ? [chromium]
  : process.env.FIREFOX_ONLY
    ? [firefox]
    : [chromium, webkit, firefox]) {
  const b =
    engine === firefox
      ? await engine.launchPersistentContext(process.env.FF_PROFILE || "")
      : await engine.launch();
  try {
    const p = await b.newPage({
      viewport: { width: engine === chromium ? 1440 : 375, height: 850 },
    });
    const errors = [];
    p.on("pageerror", (e) => errors.push(e.message));
    p.on("response", (r) => {
      if (r.status() >= 400) errors.push(r.url());
    });
    p.on("dialog", (d) => d.accept());
    p.setDefaultTimeout(6000);
    const label = (v) => p.getByLabel(v, { exact: true }),
      click = (v) => p.getByText(v, { exact: true }).first().click(),
      seen = (v) => p.getByText(v, { exact: true }).first().waitFor(),
      state = () =>
        p.evaluate(() => JSON.parse(localStorage.getItem("springpath:v1")));
    async function nav(name) {
      if (engine !== chromium) await label("Navigation").click();
      await p.getByRole("navigation").getByText(name, { exact: true }).click();
      await p.locator("h1").waitFor();
    }
    await p.goto(base);
    await seen("613h");
    await label("Weekly capacity").press("ArrowRight");
    await seen("56");
    await label("Change focus").selectOption("T09");
    await click("Open task");
    await label("T09 status").selectOption("Done");
    await p.locator("#T09 textarea").fill("Test artifact");
    await p.reload();
    await label("T09 status").waitFor();
    assert.equal(
      await p.locator("#T09 textarea").inputValue(),
      "Test artifact",
    );
    await label("Search tasks").fill("T09");
    await label("Track").selectOption("Java");
    await seen("No tasks match these filters.");
    await click("Clear filters");
    await nav("Projects");
    await seen("1 / 9 milestones");
    await nav("Skills");
    await label("React 19 / Next.js").selectOption("Independent");
    await p.reload();
    await seen("1 / 37");
    await nav("Evidence");
    await p.locator("#C01 summary").click();
    await label("C01 status").selectOption("Verified");
    await seen("Missing evidence");
    await label("Evidence notes")
      .filter({ visible: true })
      .fill("Approved reference");
    await seen("1 / 15");
    await p.getByRole("button", { name: "Verified", exact: true }).click();
    assert.equal(await p.locator("main details").count(), 1);
    await nav("Overview");
    await seen("587h");
    await label("Appearance").click();
    await click("Dark");
    await p.reload();
    await seen("587h");
    assert.equal(await p.locator("html").getAttribute("data-theme"), "Dark");
    if (engine === chromium) {
      await label("Manage data").click();
      const download = p.waitForEvent("download");
      await click("Export progress");
      const file = await (await download).path(),
        before = await state();
      await p.locator("input[type=file]").setInputFiles({
        name: "invalid.json",
        mimeType: "application/json",
        buffer: Buffer.from("{"),
      });
      await seen("Invalid or incompatible backup. No changes made.");
      assert.deepEqual(await state(), before);
      await p.keyboard.press("Escape");
      await label("Weekly capacity").press("Home");
      await label("Manage data").click();
      await p.locator("input[type=file]").setInputFiles(file);
      await click("Replace current progress");
      await seen("Progress restored.");
      assert.deepEqual(await state(), before);
      await p.keyboard.press("Escape");
      await p.goto(base + "roadmap/?task=T22");
      await label("T22 status").selectOption("Done");
      await nav("Projects");
      await p.getByText("1 / 5 milestones", { exact: true }).first().waitFor();
      assert.equal(
        await p.getByText("1 / 5 milestones", { exact: true }).count(),
        2,
      );
      await click("Record results in evidence ↗");
      await label("C13 status").waitFor();
    }
    assert.deepEqual(errors, []);
    console.log(engine.name(), "passed");
  } finally {
    await b.close();
  }
}
