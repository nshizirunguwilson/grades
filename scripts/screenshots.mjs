// One-off screenshot driver. Spins up puppeteer-core against the installed
// Google Chrome, seeds localStorage with realistic data, then walks the app
// through three states (real grades, what-if mode, gating) and saves PNGs to
// docs/screenshots/.
//
// Run: node scripts/screenshots.mjs
// Requires the dev server to be running on http://127.0.0.1:5173.

import puppeteer from "puppeteer-core";
import { mkdir } from "node:fs/promises";

const CHROME =
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome";
const URL = "http://localhost:5173/";
const OUT = "docs/screenshots";
const VIEWPORT_DESKTOP = { width: 1280, height: 900, deviceScaleFactor: 2 };
const VIEWPORT_MOBILE = { width: 414, height: 896, deviceScaleFactor: 2 };

const uid = () => Math.random().toString(36).slice(2, 10);

const completeData = (() => {
  const item = (name, type, weight, value, whatIf = null) => ({
    id: uid(),
    name,
    type,
    weight,
    value,
    whatIf,
  });
  return {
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
  };
})();

// Same shape but the most recent subject has no name and incomplete weights,
// so the Add-Subject buttons turn off and surface the disabled reason copy.
const gatedData = JSON.parse(JSON.stringify(completeData));
gatedData.subjects.push({
  id: uid(),
  name: "",
  items: [
    {
      id: uid(),
      name: "Quiz",
      type: "FA",
      weight: 20,
      value: null,
      whatIf: null,
    },
  ],
});

async function seed(page, state) {
  await page.evaluate((s) => {
    localStorage.setItem("grades:v2", JSON.stringify(s));
  }, state);
  await page.reload({ waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 400)); // allow render polish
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
  await page.setViewport(VIEWPORT_DESKTOP);

  // 1. Hero — full report card with three subjects, real grades.
  await page.goto(URL, { waitUntil: "networkidle0" });
  await seed(page, completeData);
  await page.evaluate(() => window.scrollTo(0, 0));
  await shoot(page, "01-report-card.png");

  // 2. Full page (entire app at desktop width)
  await shoot(page, "02-full-page.png", { fullPage: true });

  // 3. Subject card detail — scroll to the first subject card.
  await page.evaluate(() => {
    const cards = document.querySelectorAll("section.card");
    if (cards.length > 0)
      cards[0].scrollIntoView({ behavior: "instant", block: "start" });
  });
  await new Promise((r) => setTimeout(r, 200));
  await shoot(page, "03-subject-card.png");

  // 4. What-if mode — toggle on, type a hypothetical, capture amber pill state.
  await page.evaluate(() => {
    const state = JSON.parse(localStorage.getItem("grades:v2"));
    state.forecast = true;
    // Override one item with a what-if value so we capture the amber pill.
    const subj = state.subjects[0];
    const finalExam = subj.items.find((i) => i.name === "Final Exam");
    if (finalExam) finalExam.whatIf = 95;
    localStorage.setItem("grades:v2", JSON.stringify(state));
  });
  await page.reload({ waitUntil: "networkidle0" });
  await page.evaluate(() => document.fonts.ready);
  await new Promise((r) => setTimeout(r, 400));
  await page.evaluate(() => window.scrollTo(0, 0));
  await shoot(page, "04-whatif-on.png");

  // 5. What-if subject card detail (scroll into the first subject card to show
  //    the amber input + override caption inline).
  await page.evaluate(() => {
    const cards = document.querySelectorAll("section.card");
    if (cards.length > 0)
      cards[0].scrollIntoView({ behavior: "instant", block: "start" });
    window.scrollBy(0, -20);
  });
  await new Promise((r) => setTimeout(r, 200));
  await shoot(page, "05-whatif-subject.png");

  // 6. Add-subject gating — incomplete final subject blocks new ones.
  await seed(page, gatedData);
  await page.evaluate(() => window.scrollTo(0, 0));
  await shoot(page, "06-gating.png");

  // 6b. Bottom of the page on gated state — captures the disabled
  //     "Finish previous subject — …" button in its full glory.
  await page.evaluate(() => {
    const btns = document.querySelectorAll("button");
    for (const b of btns) {
      if (b.textContent?.includes("Finish previous subject")) {
        b.scrollIntoView({ block: "center", behavior: "instant" });
        break;
      }
    }
  });
  await new Promise((r) => setTimeout(r, 200));
  await shoot(page, "06b-gating-button.png");

  // 7. Mobile — narrow viewport.
  await page.setViewport(VIEWPORT_MOBILE);
  await seed(page, completeData);
  await page.evaluate(() => window.scrollTo(0, 0));
  await shoot(page, "07-mobile.png");
  await shoot(page, "08-mobile-full.png", { fullPage: true });

  await browser.close();
  console.log("\nAll screenshots saved to docs/screenshots/");
})();
