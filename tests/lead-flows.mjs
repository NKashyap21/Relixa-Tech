// Run against an isolated, configured test server. Use synthetic recipients only.
import assert from "node:assert/strict";
import { chromium } from "playwright-core";
const base = new URL(process.env.TEST_URL || "http://127.0.0.1:4187");
if (base.hostname !== "127.0.0.1") throw Error("Use the isolated loopback test server.");
const browser = await chromium.launch({ executablePath: process.env.CHROME_PATH, args: ["--no-sandbox"] });
try {
  const page = await browser.newPage();
  for (const intent of ["assessment", "rfq", "consultation"]) {
    await page.goto(new URL(intent === "assessment" ? "/assessment/" : "/contact/?intent=" + intent, base).href);
    for (const [name, value] of Object.entries({
      name: "Test Buyer", company: "Example", designation: "Planner",
      mobile: "9999999999", email: intent + "@example.invalid", location: "Demo"
    })) await page.locator('[name="' + name + '"]').fill(value);
    if (intent === "assessment") {
      await page.locator("[name=assessmentArea]").selectOption("Warehouse space utilisation");
    } else {
      await page.locator("[name=service]").selectOption("warehousing");
      if (intent === "rfq") {
        await page.waitForFunction(() => !document.querySelector("#rfq-file").disabled);
        await page.locator("#rfq-file").setInputFiles({
          name: "synthetic-brief.pdf", mimeType: "application/pdf",
          buffer: Buffer.from("%PDF-1.4\n% synthetic QA fixture\n%%EOF")
        });
      }
    }
    await page.locator("[name=consent]").check();
    await page.locator("#enquiry button").click();
    await page.waitForFunction(() => document.querySelector("#feedback").textContent.startsWith("Enquiry received."));
    const event = {assessment:"assessment_request", rfq:"rfq_upload", consultation:"consultation_request"}[intent];
    assert(await page.evaluate(name => window.dataLayer.some(item => item.event === name), event));
    console.log(intent, "receipt and confirmation event passed");
  }
  for (const kind of ["warehouse-space", "warehouse-cost", "manpower-productivity"]) {
    await page.goto(new URL("/smart-tools/" + kind + "/", base).href);
    const download = page.waitForEvent("download");
    await page.getByRole("button", {name:"Download estimate"}).click();
    assert.equal((await download).suggestedFilename(), "relixa-" + kind + ".txt");
  }
  console.log("Three calculator summary downloads passed");
} finally {
  await browser.close();
}
