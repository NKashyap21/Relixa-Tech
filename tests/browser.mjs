import { chromium } from "playwright-core";
import assert from "node:assert/strict";
import { mkdir, readFile } from "node:fs/promises";
import { createRequire } from "node:module";
const require = createRequire(import.meta.url),
  axe = require.resolve("axe-core/axe.min.js");
const base = process.env.TEST_URL || "http://127.0.0.1:4173";
const browser = await chromium.launch({
  executablePath: process.env.CHROME_PATH || undefined,
  args: ["--no-sandbox", "--disable-dev-shm-usage"],
});
const paths = [
  ...String(await readFile("build/sitemap.xml")).matchAll(/<loc>(.*?)<\/loc>/g),
].map((m) => new URL(m[1]).pathname);
const context = await browser.newContext(),
  page = await context.newPage(),
  errors = [],
  broken = [],
  headings = new Set(),
  descriptions = new Set();
page.on("pageerror", (e) => errors.push(e.message));
page.on("console", (m) => {
  if (m.type() === "error" && !m.text().includes("503")) errors.push(m.text());
});
page.on("response", (r) => {
  if (r.status() >= 400 && !r.url().includes("/api/enquiry"))
    broken.push(r.url());
});
await mkdir("screenshots", { recursive: true });
try {
  const reviewed = new Set(),
    major = [
      "/",
      "/solutions/warehousing/",
      "/industries/fmcg/",
      "/technology/",
      "/smart-tools/",
      "/smart-tools/warehouse-cost/",
      "/smart-tools/manpower-productivity/",
      "/smart-tools/warehouse-space/",
      "/contact/",
      "/assessment/",
      "/about/",
      "/operational-excellence/",
    ];
  for (const width of [360, 390, 768, 1024, 1440, 1920]) {
    await page.setViewportSize({ width, height: width < 500 ? 844 : 900 });
    for (const path of paths) {
      await page.goto(base + path);
      const issues = await page.evaluate(() => {
        const issues = [];
        if (document.documentElement.scrollWidth > innerWidth + 1)
          issues.push("horizontal overflow");
        if (document.querySelectorAll("h1").length !== 1)
          issues.push("main heading");
        if (
          !document
            .querySelector("meta[name=robots]")
            .content.includes("noindex")
        )
          issues.push("staging indexing");
        for (const img of document.images)
          if (!img.alt || (img.complete && !img.naturalWidth))
            issues.push("image " + img.src);
        return issues;
      });
      assert.deepEqual(issues, [], width + " " + path + " " + issues);
      if (width === 360) {
        const title = await page.title(),
          desc = await page
            .locator("meta[name=description]")
            .getAttribute("content");
        assert(!headings.has(title));
        assert(!descriptions.has(desc));
        headings.add(title);
        descriptions.add(desc);
        for (const href of await page
          .locator("a[href],link[rel=stylesheet],script[src],img[src]")
          .evaluateAll((els) => els.map((el) => el.href || el.src))) {
          const url = new URL(href);
          if (url.origin !== base || reviewed.has(href)) continue;
          reviewed.add(href);
          const resp = await context.request.get(href);
          assert(resp.ok(), href);
          if (url.hash)
            assert(
              (await resp.text()).includes('id="' + url.hash.slice(1) + '"'),
              href,
            );
        }
      }
      if ([390, 1440].includes(width) && major.includes(path)) {
        await page.screenshot({
          path:
            "screenshots/" +
            (path.split("/").filter(Boolean).join("-") || "home") +
            "-" +
            width +
            ".jpg",
          quality: 76,
        });
        await page.evaluate(await readFile(axe, "utf8"));
        const violations = await page.evaluate(async () =>
          (
            await window.axe.run(document, {
              runOnly: ["wcag2a", "wcag2aa", "wcag21aa", "wcag22aa"],
            })
          ).violations.map(
            (v) =>
              v.id + " " + v.nodes.map((n) => n.target.join(" ")).join(";"),
          ),
        );
        assert.deepEqual(violations, [], path + " " + width + " " + violations);
      }
    }
    await page.goto(base);
    if (width <= 1120) {
      await page.locator("#toggle").click();
      assert(await page.locator("#menu").isVisible());
    }
    const summary = page.locator("summary").first();
    await summary.focus();
    await page.keyboard.press("Enter");
    assert(await page.locator("#menu details[open]").count());
    await page.keyboard.press("Escape");
    assert.equal(await page.locator("#menu details[open]").count(), 0);
    console.log(width + "px: " + paths.length + " pages checked");
  }
  await page.goto(base + "/technology/");
  const dash = page.locator("#dashboard-data"),
    before = await dash.innerText();
  await page.locator("#hub").selectOption("2");
  assert.notEqual(await dash.innerText(), before);
  const changed = await dash.innerText();
  await page.locator("#period").selectOption("30");
  assert.notEqual(await dash.innerText(), changed);
  await page.goto(
    base + "/smart-tools/warehouse-cost/?utm_source=browser-test",
  );
  const form = page.locator("#calc");
  await form.locator("[name=area]").fill("0");
  assert.match(await page.locator("#results").innerText(), /Check/);
  await form.locator("[type=reset]").click();
  await form.locator("[name=people]").fill("10");
  assert.match(await page.locator("#results").innerText(), /2,20,000/);
  await page.route("**/api/enquiry", async route => {
    if (route.request().method() === "GET") return route.fulfill({json:{available:true, uploads:false}});
    return route.continue();
  });
  await page.locator(".transfer").click();
  await page.waitForURL("**/contact/**");
  await page.waitForLoadState("networkidle");
  assert.equal(
    await page.locator("[name=service]").inputValue(),
    "warehousing",
  );
  assert(await page.locator("[name=attachEstimate]").isChecked());
  await page.locator("#enquiry button").click();
  assert.equal(
    await page.locator("#enquiry :invalid").first().getAttribute("name"),
    "name",
  );
  for (const [name, value] of Object.entries({
    name: "Test Buyer",
    company: "Example",
    email: "buyer@example.invalid",
    mobile: "9999999999",
    location: "Demo",
    requirements: "Sample warehouse review",
  }))
    await page.locator("[name=" + name + "]").fill(value);
  await page.locator("[name=consent]").check();
  assert(await page.locator("[type=file]").isDisabled());
  await page.locator("#enquiry button").click();
  await page.waitForFunction(() =>
    document
      .querySelector("#feedback")
      .textContent.includes("awaiting configuration"),
  );
  await page.route("**/api/enquiry", (route) => {
    const data = route.request().postDataJSON();
    assert.equal(data.calculator.inputs.people, "10");
    assert.equal(data.campaign.utm_source, "browser-test");
    assert.equal(data.source, "/smart-tools/warehouse-cost/");
    return route.fulfill({
      json: { reference: "RLX-11111111-1111-4111-8111-111111111111" },
    });
  });
  await page.locator("#enquiry button").click();
  await page.waitForFunction(() =>
    document
      .querySelector("#feedback")
      .textContent.startsWith("Enquiry received."),
  );
  assert.equal(await page.locator("#brief").count(), 0);
  await page.goto(base);
  assert.equal(await page.locator(".hero + section h2").innerText(), "Experience Meets Innovation");
  await page.goto(base + "/smart-tools/warehouse-space/");
  await page.locator("[name=lengthFt]").fill("2");
  assert.match(await page.locator("#results").innerText(), /Storage footprint \(sq\. ft\.\)\s*439\.52/);
  await page.goto(base + "/smart-tools/manpower-productivity/");
  await page.locator("[name=volume]").fill("9600");
  assert.match(await page.locator("#results").innerText(), /Scheduled daily manpower-shifts\s*32/);
  assert.deepEqual(errors, []);
  assert.deepEqual(broken, []);
  console.log(
    "Interactions, links, screenshots and automated accessibility checks passed",
  );
} finally {
  await browser.close();
}
