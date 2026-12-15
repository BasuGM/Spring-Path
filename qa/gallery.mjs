import { chromium } from "playwright";
const base = `http://127.0.0.1:${process.env.PORT || 8767}${process.env.BASE_PATH || ""}/`;
const b = await chromium.launch();
const errors = [];
await Promise.all(
  ["overview", "roadmap", "skills", "projects", "evidence"].map(
    async (name) => {
      const c = await b.newContext({
          viewport: { width: 1440, height: 1096 },
          colorScheme: ["projects", "roadmap"].includes(name)
            ? "dark"
            : "light",
        }),
        p = await c.newPage();
      p.on("pageerror", (e) => errors.push(e.message));
      p.on("response", (r) => {
        if (r.status() >= 400) errors.push(r.url());
      });
      for (const filled of [true]) {
        await p.goto(
          base +
            (name === "overview" ? "" : name + "/"),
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

        if (name === "roadmap") await p.locator("#T01 summary").click();
        if (name === "evidence") await p.locator("#C01 summary").click();
        await p.screenshot({
          path: "docs/images/" + name + ".jpg",
          quality: 92,
          animations: "disabled",
        });
      }
      await c.close();
    },
  ),
);
console.log(errors);
await b.close();
