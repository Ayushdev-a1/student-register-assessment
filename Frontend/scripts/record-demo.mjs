import { chromium } from "playwright";
import { mkdirSync, renameSync } from "node:fs";

const base = process.env.DEMO_URL || "http://localhost:5173";
const out = "../deliverables";
mkdirSync(out, { recursive: true });

const browser = await chromium.launch({
  executablePath:
    "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  headless: true,
});
const context = await browser.newContext({
  viewport: { width: 1280, height: 800 },
  recordVideo: { dir: out, size: { width: 1280, height: 800 } },
});
const page = await context.newPage();
let app = page;
const browserErrors = [];
page.on("pageerror", (error) => browserErrors.push(error.message));

const pause = (ms = 1500) => page.waitForTimeout(ms);
async function chapter(label) {
  await page.evaluate((text) => {
    let note = document.getElementById("demo-chapter");
    if (!note) {
      note = document.createElement("div");
      note.id = "demo-chapter";
      Object.assign(note.style, {
        position: "fixed",
        top: "16px",
        right: "16px",
        zIndex: "9999",
        padding: "9px 13px",
        borderRadius: "6px",
        background: "#222620",
        color: "#fff",
        font: "500 13px Arial, sans-serif",
        boxShadow: "0 2px 8px #0002",
        pointerEvents: "none",
      });
      document.body.appendChild(note);
    }
    note.textContent = text;
  }, label);
  await pause(1500);
}
async function type(locator, value) {
  await locator.click();
  await locator.fill("");
  await locator.pressSequentially(value, { delay: 65 });
  await pause(700);
}
async function addStudent(name, level, stream, interests) {
  await app.getByRole("button", { name: "Add student" }).first().click();
  await pause(800);
  await type(app.getByPlaceholder("Full name"), name);
  await app.locator("dialog select").nth(0).click();
  await app.locator("dialog select").nth(0).selectOption(level);
  await pause(600);
  await app.locator("dialog select").nth(1).click();
  await app.locator("dialog select").nth(1).selectOption(stream);
  await pause(600);
  await type(
    app.getByPlaceholder("e.g. Architecture, economics, research"),
    interests,
  );
  await app
    .locator("dialog")
    .getByRole("button", { name: "Add student" })
    .click();
  await app.getByRole("dialog").waitFor({ state: "hidden" });
  await app.getByText(name).waitFor();
  await pause(1500);
}
async function deleteStudent(name) {
  page.once("dialog", (dialog) => dialog.accept());
  await app.getByRole("button", { name: `Delete ${name}` }).click();
  await app.getByText(name).waitFor({ state: "hidden" });
  await pause(1500);
}

try {
  await page.goto(base, { waitUntil: "networkidle" });
  await app.locator(".register").waitFor();
  await page.evaluate(() => {
    const cursor = document.createElement("div");
    Object.assign(cursor.style, {
      position: "fixed",
      zIndex: "10000",
      width: "12px",
      height: "12px",
      border: "2px solid #243b29",
      borderRadius: "50%",
      background: "#fff",
      pointerEvents: "none",
      transform: "translate(-50%, -50%)",
    });
    document.body.appendChild(cursor);
    document.addEventListener("mousemove", (event) => {
      cursor.style.left = `${event.clientX}px`;
      cursor.style.top = `${event.clientY}px`;
    });
  });
  await chapter("Student register · desktop");
  await addStudent(
    "Nisha Rao",
    "XII",
    "Science PCB",
    "Medicine, public health",
  );

  await chapter("Edit a record");
  await app.getByRole("button", { name: "Edit Nisha Rao" }).click();
  await pause(700);
  await type(
    app.getByPlaceholder("e.g. Architecture, economics, research"),
    "Medicine, health research",
  );
  await app.getByRole("button", { name: "Save changes" }).click();
  await app.getByText("Medicine, health research").waitFor();
  await pause(1200);

  await chapter("Search by name");
  await type(app.getByPlaceholder("Search by student name"), "Nisha");
  await pause(1400);
  await app.getByPlaceholder("Search by student name").fill("");
  await pause(700);

  await chapter("Filter by class and stream");
  await app.getByLabel("Filter by class").click();
  await app.getByLabel("Filter by class").selectOption("XII");
  await pause(1800);
  await app.getByLabel("Filter by stream").click();
  await app.getByLabel("Filter by stream").selectOption("Science PCB");
  await pause(1800);
  await app.getByLabel("Filter by class").selectOption("All classes");
  await app.getByLabel("Filter by stream").selectOption("All streams");
  await pause(700);

  await chapter("Delete a record");
  await deleteStudent("Nisha Rao");

  await chapter("Responsive mobile layout");
  await page.setContent(`<html><head><style>
    html,body{margin:0;height:100%;background:#ebe8e1;font-family:Arial,sans-serif}
    .stage{height:100%;display:flex;justify-content:center;align-items:center}
    .phone{width:390px;height:780px;background:#f7f4ee;border:1px solid #d5d0c6;border-radius:18px;overflow:hidden;box-shadow:0 12px 36px #24211d24}
    iframe{width:100%;height:100%;border:0}
  </style></head><body><div class="stage"><div class="phone"><iframe id="mobile-demo" src="${base}"></iframe></div></div></body></html>`);
  app = page.frameLocator("#mobile-demo");
  await app.locator(".register").waitFor();
  await pause(2500);
  await addStudent("Kabir Joshi", "XI", "Commerce", "Economics, business");
  await chapter("Mobile search and edit");
  await type(app.getByPlaceholder("Search by student name"), "Kabir");
  await pause(1200);
  await app.getByPlaceholder("Search by student name").fill("");
  await app.getByRole("button", { name: "Edit Kabir Joshi" }).click();
  await type(
    app.getByPlaceholder("e.g. Architecture, economics, research"),
    "Economics, entrepreneurship",
  );
  await app.getByRole("button", { name: "Save changes" }).click();
  await app.getByText("Economics, entrepreneurship").waitFor();
  await pause(1200);
  await chapter("Mobile deletion");
  await deleteStudent("Kabir Joshi");
  await pause(2000);

  if (browserErrors.length) throw new Error(browserErrors.join("; "));
  console.log(
    "Recorded add, edit, search, filters, delete, and mobile interactions",
  );
} finally {
  const video = page.video();
  await context.close();
  if (video) renameSync(await video.path(), `${out}/demo-candidate.webm`);
  await browser.close();
}
