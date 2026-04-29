// One-off screenshot driver. Spins up puppeteer-core against the installed
// Google Chrome, seeds localStorage with realistic data, then walks the app
// through several states and saves PNGs to docs/screenshots/.
//
// Run: node scripts/screenshots.mjs
// Requires the dev server to be running on http://localhost:5173.

import puppeteer from "puppeteer-core";
import { mkdir } from "node:fs/promises";

const CHROME =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const URL = "http://localhost:5173/";
const OUT = "docs/screenshots";
const VIEWPORT_DESKTOP = { width: 1280, height: 900, deviceScaleFactor: 2 };
const VIEWPORT_MOBILE = { width: 414, height: 896, deviceScaleFactor: 2 };

const uid = () => Math.random().toString(36).slice(2, 10);

const item = (name, type, weight, value, whatIf = null) => ({
  id: uid(),
  name,
  type,
  weight,
  value,
  whatIf,
});

const completeData = {
  student: {
    fullName: "Wilson Nshizirungu",
    school: "African Leadership University",
  },
  subjects: [
    {
      id: uid(),
      name: "Introduction_to_Python_Programming_and_Databases",
      items: [
        item("Quiz 1", "FA", 10, 88),
        item("Assignment 1", "FA", 20, 92),
        item("Project", "FA", 30, 85),
        item("Midterm", "SA", 15, 78),
        item("Final Exam", "SA", 25, 84),
      ],
    },
    {
      id: uid(),
      name: "Introduction_to_Linux_and_IT_Tools",
      items: [
        item("Lab 1", "FA", 15, 95),
        item("Lab 2", "FA", 15, 90),
        item("Group Assignment", "FA", 30, 88),
        item("Mid-term Exam", "SA", 20, 82),
        item("Final Exam", "SA", 20, 86),
      ],
    },
    {
      id: uid(),
      name: "MATH 101: Calculus and Linear Algebra",
      items: [
        item("Problem Set 1", "FA", 20, 76),
        item("Problem Set 2", "FA", 20, 80),
        item("Class Participation", "FA", 20, 90),
        item("Midterm", "SA", 15, 72),
        item("Final Exam", "SA", 25, null),
      ],
    },
  ],
  forecast: false,
  showMath: false,
  printTheme: "report",
  whatIfBannerDismissed: false,
};

async function seed(page, state, theme = "auto") {
  await page.evaluate(
    ({ state, theme }) => {
      localStorage.setItem("grades:v2", JSON.stringify(state));
      localStorage.setItem("grades:theme", theme);
    },
    { state, theme },
  );
  await page.reload({ waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 400));
}

async function shoot(page, file, opts = {}) {
  await mkdir(OUT, { recursive: true });
  await page.screenshot({
    path: `${OUT}/${file}`,
    fullPage: opts.fullPage ?? false,
    type: "png",
  });
  console.log(`✓ ${file}`);
}

(async () => {
  const browser = await puppeteer.launch({
    executablePath: CHROME,
    headless: "new",
    args: ["--no-sandbox", "--disable-setuid-sandbox"],
    defaultViewport: VIEWPORT_DESKTOP,
  });
  const page = await browser.newPage();
  await page.emulateMediaFeatures([
    { name: "prefers-color-scheme", value: "light" },
  ]);
  await page.setViewport(VIEWPORT_DESKTOP);

  // 1. Hero, light.
  await page.goto(URL, { waitUntil: "networkidle0" });
  await seed(page, completeData, "light");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shoot(page, "01-report-card.png");

  // 2. Full page.
  await shoot(page, "02-full-page.png", { fullPage: true });

  // 3. Subject card detail.
  await page.evaluate(() => {
    const cards = document.querySelectorAll("section.card");
    if (cards.length > 0)
      cards[0].scrollIntoView({ behavior: "instant", block: "start" });
  });
  await new Promise((r) => setTimeout(r, 200));
  await shoot(page, "03-subject-card.png");

  // 4. What-if mode.
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("grades:v2"));
    state.forecast = true;
    state.whatIfBannerDismissed = false;
    const subj = state.subjects[0];
    const finalExam = subj.items.find((i) => i.name === "Final Exam");
    if (finalExam) finalExam.whatIf = 95;
    localStorage.setItem("grades:v2", JSON.stringify(state));
  });
  await page.reload({ waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 400));
  await shoot(page, "04-whatif-on.png");

  await page.evaluate(() => {
    const cards = document.querySelectorAll("section.card");
    if (cards.length > 0)
      cards[0].scrollIntoView({ behavior: "instant", block: "start" });
    window.scrollBy(0, -20);
  });
  await new Promise((r) => setTimeout(r, 200));
  await shoot(page, "05-whatif-subject.png");

  // 6. Reverse what-if dialog.
  await seed(page, completeData, "light");
  await new Promise((r) => setTimeout(r, 200));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll("button"));
    const need = btns.find((b) =>
      b.textContent?.trim().includes("What do I need"),
    );
    need?.click();
  });
  await new Promise((r) => setTimeout(r, 250));
  await shoot(page, "09-reverse-whatif.png");

  // 7. Show-the-math expansion.
  await page.evaluate(() => {
    // close dialog
    const closeBtns = Array.from(document.querySelectorAll("button"));
    const close = closeBtns.find((b) =>
      b.getAttribute("aria-label") === "Close",
    );
    close?.click();
  });
  await new Promise((r) => setTimeout(r, 200));
  await page.evaluate(() => {
    const btns = Array.from(document.querySelectorAll("button"));
    const math = btns.find((b) => b.textContent?.trim() === "Math");
    math?.click();
  });
  await new Promise((r) => setTimeout(r, 200));
  await page.evaluate(() => {
    const cards = document.querySelectorAll("section.card");
    if (cards.length > 0)
      cards[0].scrollIntoView({ behavior: "instant", block: "start" });
  });
  await new Promise((r) => setTimeout(r, 200));
  await shoot(page, "10-show-math.png");

  // 8. Dark mode.
  await seed(page, completeData, "dark");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shoot(page, "11-dark-mode.png");

  // 9. Mobile (light).
  await page.setViewport(VIEWPORT_MOBILE);
  await seed(page, completeData, "light");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shoot(page, "07-mobile.png");
  await shoot(page, "08-mobile-full.png", { fullPage: true });

  // 10. Mobile dark.
  await seed(page, completeData, "dark");
  await page.evaluate(() => window.scrollTo(0, 0));
  await shoot(page, "12-mobile-dark.png");

  await browser.close();
  console.log("\nAll screenshots saved to docs/screenshots/");
})();
