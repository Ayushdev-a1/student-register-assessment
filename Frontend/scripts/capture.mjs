import { chromium } from "playwright";
import { mkdirSync, renameSync } from "node:fs";

const base = "http://localhost:5174";
const out = "../deliverables";
mkdirSync(out, { recursive: true });
const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const context = await browser.newContext({
  viewport: { width: 1440, height: 900 },
  recordVideo: { dir: out, size: { width: 1280, height: 800 } },
});
const page = await context.newPage();
page.on("pageerror", (error) => console.log("Browser error:", error.message));
page.on("console", (message) => {
  if (message.type() === "error") console.log("Console error:", message.text());
});
try {
  await page.goto(base, { waitUntil: "networkidle" });
  await page.getByText("The register is ready").waitFor();
  const records = [
    ["Aarav Mehta", "XI", "Science PCM", "Robotics, product design"],
    ["Mira Sen", "XII", "Arts/Humanities", "Psychology, public policy"],
    ["Dev Shah", "XI", "Commerce", "Entrepreneurship, finance"],
  ];
  for (const [name, level, stream, interests] of records) {
    await page.getByRole("button", { name: "Add student" }).first().click();
    await page.getByPlaceholder("Full name").fill(name);
    await page.locator("dialog select").nth(0).selectOption(level);
    await page.locator("dialog select").nth(1).selectOption(stream);
    await page
      .getByPlaceholder("e.g. Architecture, economics, research")
      .fill(interests);
    await page
      .locator("dialog")
      .getByRole("button", { name: "Add student" })
      .click();
    await page.getByRole("dialog").waitFor({ state: "hidden" });
  }
  await page.screenshot({ path: `${out}/desktop.png`, fullPage: true });
  await page.getByPlaceholder("Search by student name").fill("Mira");
  await page.getByText("Showing 1 of 3 students").waitFor();
  await page.getByPlaceholder("Search by student name").fill("");
  await page.getByLabel("Filter by class").selectOption("XII");
  await page.getByText("Showing 1 of 3 students").waitFor();
  await page.getByLabel("Filter by class").selectOption("All classes");
  await page.getByRole("button", { name: "Edit Mira Sen" }).click();
  await page
    .getByPlaceholder("e.g. Architecture, economics, research")
    .fill("Psychology, education");
  await page.getByRole("button", { name: "Save changes" }).click();
  await page.getByText("Psychology, education").waitFor();
  await page.setViewportSize({ width: 390, height: 844 });
  await page.screenshot({ path: `${out}/mobile.png`, fullPage: true });
  console.log(
    "Screenshots captured; create, search, filter, and edit verified",
  );
} finally {
  const video = page.video();
  await context.close();
  if (video) renameSync(await video.path(), `${out}/demo.webm`);
  await browser.close();
}
