import { chromium } from "playwright";
import AxeBuilder from "@axe-core/playwright";
const b = await chromium.launch();
const errors = [];
await Promise.all(
  ["overview", "roadmap", "skills", "projects", "evidence"].map(
    async (name) => {
      const c = await b.newContext(),
        p = await c.newPage();
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      for (const filled of [false, true]) {
        await p.goto(
          "http://127.0.0.1:8767/" + (name === "overview" ? "" : name + "/"),
        );
        if (filled)
          await p.evaluate(() => {
            const work = Object.fromEntries(
              Array.from({ length: 12 }, (_, i) => [
                "T" + String(i + 1).padStart(2, "0"),
                {
                  status:
                    i === 11 ? "In progress" : i === 10 ? "Blocked" : "Done",
                  note: "Review integration test results",
                },
              ]),
            );
            localStorage.setItem(
              "springpath:v1",
              JSON.stringify({
                version: 1,
                capacity: 14,
                theme: "System",
                work,
                pin: "T12",
                scores: { S01: 4, S02: 3, S03: 2, S04: 3 },
                evidence: {
                  C01: {
                    status: "Evidence collected",
                    note: "Review approved scope",
                  },
                  C13: { status: "Verified", note: "Local benchmark report" },
                },
              }),
            );
          });
        if (filled) await p.reload();
        await p.waitForSelector("h1");
        await p.evaluate(() => document.fonts.ready);
        if (filled && name === "roadmap")
          await p.locator("#T01 summary").click();
        if (filled && name === "evidence")
          await p.locator("#C01 summary").click();
        for (const colorScheme of ["light", "dark"]) {
          await p.emulateMedia({ colorScheme });
          for (const width of [1440, 375, 430, 768, 1280, 1920]) {
            await p.setViewportSize({ width, height: 940 });
            const id = [
              filled ? "sample" : "fresh",
              name,
              width,
              colorScheme,
            ].join("-");
            if (
              await p.evaluate(
                () => document.documentElement.scrollWidth > innerWidth,
              )
            )
              errors.push(id);
            await p.screenshot({
              path: "qa/screens/" + id + ".png",
              fullPage: true,
              animations: "disabled",
            });
            if (!filled && width === 1440) {
              const a = await new AxeBuilder({ page: p }).analyze();
              console.log(
                id,
                a.violations.map((x) => [
                  x.id,
                  x.impact,
                  x.nodes[0].html.slice(0, 80),
                ]),
              );
            }
          }
        }
      }
      await c.close();
    },
  ),
);
console.log("Errors", errors);
await b.close();
