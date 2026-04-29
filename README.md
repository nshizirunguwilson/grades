# Grades.

A quiet, editorial calculator for marks — weighted across formative and
summative assessments, expressed as a GPA on a 5-point scale. Built for
students who want to know exactly where they stand and project where
they could land.

![Report card with three subjects — Wilson Nshizirungu, African Leadership University, GPA band "Good"](docs/screenshots/01-report-card.png)

---

## Contents

1. [Overview](#overview)
2. [Screenshots](#screenshots)
3. [Features](#features)
4. [Quick start](#quick-start)
5. [How the math works](#how-the-math-works)
6. [Using the app](#using-the-app)
   - [Subjects and grade items](#subjects-and-grade-items)
   - [What-if mode (forecast)](#what-if-mode-forecast)
   - [Reverse what-if — "what do I need?"](#reverse-what-if--what-do-i-need)
   - [Show the math](#show-the-math-1)
   - [Undo / redo](#undo--redo)
   - [Drag to reorder subjects](#drag-to-reorder-subjects)
   - [Dark mode and themes](#dark-mode-and-themes)
   - [Report card, Transcript, and PDF export](#report-card-transcript-and-pdf-export)
   - [CSV export, import, merge, and diff](#csv-export-import-merge-and-diff)
   - [Encrypted shareable link](#encrypted-shareable-link)
   - [Install as a PWA / offline use](#install-as-a-pwa--offline-use)
7. [Validation rules](#validation-rules)
8. [Auto-save and privacy](#auto-save-and-privacy)
9. [Project structure](#project-structure)
10. [Tech stack](#tech-stack)
11. [Tips and FAQ](#tips-and-faq)

---

## Overview

**Grades.** is a single-page web app for one student to track their own
marks across multiple subjects. Each subject is graded over two kinds of
assessments — **Formative (FA)** and **Summative (SA)**. FA work always
counts for **60 / 100** of a subject's grade and SA work for the
remaining **40 / 100**. The app totals everything into an overall mark
out of 100, then converts it to a **GPA out of 5** using a linear scale
(`overall ÷ 20`). Your cumulative GPA is the average of all subject
GPAs.

The interface is deliberately minimal — warm off-white background,
deep ink-grey text, **Fraunces** for editorial display type and
**Hanken Grotesk** for body. Everything is local: nothing is sent to a
server, your data lives in your browser's `localStorage`.

---

## Screenshots

### Subject card — formative, summative, weighted contributions

The full life of one subject in a single card: per-item rows for each
formative and summative assessment with FA/SA toggle, weight, and
mark; live tally of how much weight is left or over; and the totals
footer with `Total FA /100`, `Total SA /100`, `Overall /100` plus the
raw `Weighted FA /60` and `Weighted SA /40` underneath. Overall sits
on the right, vertically centred between the two rows.

![Subject card detail with two-tier totals](docs/screenshots/03-subject-card.png)

### What-if forecast — overlay hypothetical marks

Toggle the projection mode on and an amber banner explains exactly
what's happening. Every input becomes a what-if slot: type into one
and the cell turns into an amber dashed pill, the value renders in
italic amber, the rewind button (↺) appears, and the caption confirms
*"What-if · overriding real mark **X**"*. Untouched cells show the
real mark as a placeholder hint and a *"type to project"* caption —
so you always know what you'd be replacing without opening anything
extra. The header chip flips to **Projected Report** and the
cumulative GPA label changes to **Projected Cumulative GPA**.

![What-if mode with the amber banner and Projected Report header](docs/screenshots/04-whatif-on.png)
![Subject card mid what-if — Final Exam overridden 84 → 95](docs/screenshots/05-whatif-subject.png)

### Add-Subject gating — finish what you started

You can't add another subject until the most recent one is "done" —
named, with FA weights summing to exactly 60 and SA to exactly 40.
The disabled button spells out the missing pieces verbatim, so there
is never any guesswork.

![Disabled "Finish previous subject" button with the exact reasons](docs/screenshots/06b-gating-button.png)

### Reverse what-if — "what do I need?"

Pick a target — either cumulative GPA or a single subject's overall —
and the dialog computes the uniform mark you need on each remaining
empty assessment to reach it. Three outcome states: **already there**
(green, with current vs. target), **just out of reach** (amber, with
the maximum achievable), or the actual number you need.

![Reverse what-if — needs 27.40/100 on each remaining empty assessment to hit GPA 4.0](docs/screenshots/09-reverse-whatif.png)

### Show the math

Toggle **Math** in the header and every total reveals its formula
inline — Weighted FA, Weighted SA, the /100 normalisations, Overall,
GPA. Educational, trust-building, easy to verify against a calculator.

![Show-the-math expansion under a subject card revealing all formulas](docs/screenshots/10-show-math.png)

### Dark mode

Auto-follows your system preference; click the theme toggle to lock
to Light or Dark explicitly. The print/PDF export always uses the
light theme regardless of your screen choice.

![Dark mode at desktop width](docs/screenshots/11-dark-mode.png)

### Mobile

The layout collapses cleanly down to phone widths — no horizontal
scroll, the report card stacks the controls, and the subject table
keeps its three columns at narrow sizes.

![Mobile viewport at 414px showing the stacked layout](docs/screenshots/07-mobile.png)
![Mobile in dark mode](docs/screenshots/12-mobile-dark.png)

---

## Features

| | |
|---|---|
| **Multiple subjects** | Add as many subjects as you need; each holds its own list of FA and SA items |
| **Per-item weights** | Items within FA must total 60; items within SA must total 40. Live tallies tell you how much weight is left or by how much you're over |
| **Auto-save** | Every keystroke is persisted to `localStorage`. A live "Saved Xs ago" indicator shows the most recent write |
| **Undo / Redo** | Press ⌘Z / Ctrl+Z to walk back through edits, ⌘⇧Z / Ctrl+Y to redo. 50-step history with rapid-typing coalesced into single entries |
| **What-if forecast** | Toggle a projection mode and overlay hypothetical marks on top of real ones — your real grades never change |
| **Reverse what-if** | "What do I need?" — pick a target GPA or subject overall and the app solves for the uniform mark you need on remaining empty assessments. Three states: already-there, achievable, or out-of-reach with the max shown |
| **One-click rewind** | A ↺ button per row clears the what-if and restores the underlying real mark |
| **Show the math** | Toggle the **Math** button to reveal the exact formulas behind every total — Weighted FA, Weighted SA, /100 normalisations, Overall, GPA per subject, cumulative GPA |
| **Drag-to-reorder** | Each subject card has a drag handle. Reorder via mouse, touch, or keyboard (powered by `@dnd-kit`) |
| **Encrypted shareable link** | Generate a read-only URL with your data encrypted via AES-GCM-256. The key lives in the URL fragment — never sent to a server. Recipients open the link and see a decrypted, view-only report |
| **Dark mode** | Auto-follows your system; click the theme toggle to lock Auto / Light / Dark. Saved per-browser. Print always uses the light theme |
| **PWA / installable** | Manifest + service worker. Install to your dock/home screen; works offline once first loaded |
| **Report card** | A formal table at the top: Subject · Formative /100 · Summative /100 · Overall /100, plus the cumulative GPA with a verdict band (Excellent → Needs Improvement) and an italic note that adapts to your performance |
| **Two PDF themes** | Choose **Report** for the casual editorial feel or **Transcript** for a formal "Transcript of Records" — centred title, double-rule header, course table with letter grades, signature lines, methodology footer |
| **CSV export & import** | Round-trip your full data as CSV (UTF-8 + BOM), Excel- and Sheets-compatible |
| **Merge or replace import** | When importing, choose between **Merge** (add new subjects/items, overwrite matching ones) or **Replace all**. Either way you preview a full diff before committing |
| **Diff before import** | A modal shows what will change — subjects added/changed/removed, item-level changes (`weight 10 → 15`, `mark 78 → 82`) — and confirms before any state is touched |
| **Strict input validation** | All names sanitised (control chars stripped, whitespace collapsed, length capped); numbers clamped (weights to 0–60 / 0–40, marks to 0–100). Names validated against permissive Unicode patterns; inline error messages |
| **Add-Subject gating** | You can't add a new subject until the previous one has a name plus FA = 60 and SA = 40 — the disabled button explains exactly what's missing |
| **Bottom Add-Subject** | A duplicate "Add another subject" button at the foot of the list, so you don't scroll back up after subject six |
| **Dismissable banners** | Once you know what What-if mode does, dismiss the explainer with × — choice persists across sessions |
| **Clean print stylesheet** | Everything except the report card / transcript is hidden when printing; methodology footer included for context |

---

## Quick start

You need [Node.js](https://nodejs.org/) 18+.

```bash
npm install      # one-off
npm run dev      # http://127.0.0.1:5173
```

Other scripts:

```bash
npm run build    # type-check + build to dist/
npm run preview  # serve the production build
```

To regenerate the README screenshots after a UI change, start the dev
server in one shell and run the puppeteer-core driver in another:

```bash
npm run dev                     # shell 1 — leaves Vite running
node scripts/screenshots.mjs    # shell 2 — writes 9 PNGs to docs/screenshots/
```

The driver expects Google Chrome at `/Applications/Google Chrome.app`
(macOS); edit the `CHROME` constant for other platforms.

---

## How the math works

A subject has a list of grade items. Each item has:

- **type** — `FA` (formative) or `SA` (summative)
- **weight** — a number; FA items collectively must sum to **60**, SA
  items must sum to **40**, so a fully-defined subject totals **100**
- **value** — the mark you scored, on a /100 scale (optional — leave
  empty if you haven't taken the assessment yet)

### Per-subject totals

For each subject:

```
Total FA (raw)       = Σ over FA items   of  (value × weight) / 100
Total SA (raw)       = Σ over SA items   of  (value × weight) / 100
Overall              = Total FA (raw) + Total SA (raw)               // /100
Total FA (/100)      = Total FA (raw) × 100 / 60                     // normalised
Total SA (/100)      = Total SA (raw) × 100 / 40                     // normalised
GPA per subject      = Overall ÷ 20                                  // /5
```

The two views of FA and SA — raw weighted (`/60` and `/40`) and
normalised (`/100`) — are both shown at the bottom of each subject
card. The raw view tells you exactly what enters the overall sum; the
normalised view reads like a school mark.

### Cumulative GPA

```
Cumulative GPA = average of subject GPAs across subjects with at least
                 one mark recorded (subjects with all-empty marks are
                 excluded from the average)
```

### GPA bands (display only)

| GPA       | Band              |
|-----------|-------------------|
| ≥ 4.5     | Excellent         |
| ≥ 4.0     | Very Good         |
| ≥ 3.5     | Good              |
| ≥ 3.0     | Satisfactory      |
| ≥ 2.0     | Sufficient        |
| < 2.0     | Needs Improvement |

---

## Using the app

### Subjects and grade items

1. **Name a subject.** It's required and must be at least 2 characters.
   The validation pattern accepts letters, numbers, spaces, and the
   punctuation `. , ' & - _ ( ) [ ] : /` — so things like
   `MATH 101: Calculus`, `HTTPS/SSL [F:A]`, or
   `Introduction_to_Linux_and_IT_Tools` all validate.
2. **Add FA items.** Click *+ Add FA item*, fill in a name, weight, and
   (optionally) a mark. The header chip shows how much FA weight is
   left to distribute (target: 60).
3. **Add SA items.** Same flow, target weight: 40.
4. **Watch the totals.** The footer of the subject card shows Total FA
   /100, Total SA /100, Overall /100, and the raw weighted FA /60 and
   SA /40 stacked beneath. Overall is centred vertically on the right.
5. **Add another subject.** Two buttons: one in the report card header,
   one at the bottom of the list. Both are disabled until the most
   recent subject has a name and the FA + SA weights total exactly 100.
   The disabled state spells out exactly what's missing
   (`FA weights 30/60`, etc.).

### What-if mode (forecast)

This is the projection feature.

1. Click **What-if off** in the report card header to turn it on.
   The button turns amber and a banner appears explaining the mode.
2. Every mark input now edits a **hypothetical value** that overlays
   the real one. The cell turns into an amber dashed pill, the number
   shows in italic amber, and a caption beneath says
   *"What-if · overriding real mark **X**"* (or *"projection only"*
   if there's no real mark behind it).
3. The **cumulative GPA** at the top of the report card updates in
   real time using the hypothetical marks; the title changes to
   *"Projected report"* to make the projection state obvious.
4. The **↺ rewind button** next to each what-if input clears that
   hypothetical and restores the real mark (or empty state).
5. Toggle What-if off to return to your actual report. **Real grades
   are never modified by what-if values** — the two are stored
   separately on each item.

> **Real-mark hint.** When forecast is on and an item has a real mark
> but no what-if yet, the input field is empty but the placeholder
> shows the real value (e.g. "100"), and a caption beneath reads
> *"Real mark **100** · type to project"*. That way you always know
> what you'd be overriding before you type. Clearing the input simply
> empties the hypothetical — it does not pop the real value back into
> the field.

### Report card and PDF export

The card at the top of the page is your formal summary:

- **Generated date** + a *"counted of total subjects with marks"*
  subtitle and a live "Saved Xs ago" indicator (auto-saved on every
  change; hidden when printing).
- **Student** and **University / School** inputs in the editorial
  serif typeface. Validated and sanitised; appear in the printed PDF.
- **Subject table** with one row per subject — **Subject · Formative
  /100 · Summative /100 · Overall /100** — two-decimal precision.
- **Cumulative GPA** in large display type with a band chip and an
  italic, performance-aware note.

Click **PDF** to open your browser's print dialog. To get a clean
export:

1. Choose *Save as PDF* as the destination.
2. Open *More settings* and **uncheck "Headers and footers"** — that
   removes the auto-injected URL/timestamp/page-number row that
   browsers add by default. (The app already suppresses CSS-injected
   page headers; the dialog header is browser-controlled.)
3. Save. Only the report card is included; the rest of the UI is
   hidden. A methodology paragraph is added at the bottom of the PDF
   only.

### CSV export and import

**Export** (Excel- and Sheets-compatible):

1. Click **Export CSV**. A file like `wilson_nshizirun_2026-04-28.csv`
   downloads.
2. Open in Excel, Numbers, or Google Sheets. The file is UTF-8 with a
   BOM so non-Latin characters render correctly in Excel.

CSV columns:

```
Student, School, Subject, Item, Type, Weight, Value
```

- One row per grade item. Empty subjects emit a row with no item data.
- `Type` is `FA` or `SA`.
- `Weight` is the per-item weight (FA totals 60, SA totals 40 across a
  subject).
- `Value` is the mark out of 100, blank if not yet recorded.
- The `Student` and `School` columns repeat on every row but only the
  first non-empty values are read on import.

**Import**:

1. Click **Import** in the report card header.
2. Select a CSV file. The parser handles RFC4180-style quoting and
   CRLF/LF line endings.
3. The app **summarises what it found** and asks whether to **replace**
   your current data. Click OK to commit, Cancel to abort.
4. A status banner reports successes and any per-row errors
   (e.g. *"Row 5: Type must be FA or SA"*) and auto-dismisses after
   six seconds.

> Import replaces all current subjects. Your name and school are kept
> if the import file leaves them blank.

---

## Validation rules

Every input runs through one of two pipelines.

**Text** (student name, school, subject name, item name)

1. **Sanitisation** (every keystroke):
   - Control characters (NULL through unit-separator + DEL) are
     stripped — defends against pasted control bytes.
   - Whitespace runs collapse to a single space.
   - Length is capped (120 chars for name/school/subject, 80 for item).
2. **Pattern validation** (display-time):

| Field | Allowed characters | Min length |
|-------|--------------------|------------|
| Full name | Letters (any script), spaces, `. ' -` | 2 |
| School | Letters, numbers, spaces, `. , ' & - _ ( ) [ ] : /` | 2 |
| Subject | Same as school (so codes like `Course_Name_42` or `MATH 101: Calculus` pass) | 2 (required) |
| Item | Sanitised, no pattern check (assessment names are casual) | 0 |

   Invalid input shows a red border, `aria-invalid`, and a tiny error
   message under the field.

**Numbers** (weight, value)

- Non-finite values (`NaN`, `Infinity`) are rejected.
- Weight is clamped to the type's cap: `0–60` for FA, `0–40` for SA.
  Switching FA ↔ SA re-clamps the existing weight.
- Mark values are clamped to `0–100`.
- Out-of-range entries show inline red text (e.g. `Max 60`) until
  corrected.

**Subject completeness** (gates *Add subject*)

A subject is "complete" when:

- name is set, **and**
- FA weights total exactly 60, **and**
- SA weights total exactly 40.

Until the most recent subject is complete, both *Add subject* buttons
are disabled and show the precise reason
(`Add a subject name`, `FA weights 45/60`, `SA weights over by 5`,
etc.).

---

## Auto-save and privacy

- Every state change is written to `localStorage` under the key
  `grades:v2` immediately. No debouncing — saves are atomic and small.
- A green pulsing dot + relative timestamp ("Saved just now",
  "Saved 1m ago", …) confirms the write. The timestamp updates every
  five seconds.
- Migration: older `grades:v1` payloads are read on first load,
  normalised, and re-saved under `v2`.
- **Nothing leaves your browser.** No server, no tracking, no analytics.
  CSV export/import use a `Blob` URL on the client.

To start fresh, click **Reset** (asks for confirmation; preserves your
name and school) or clear the `grades:v2` key in DevTools → Application
→ Local Storage.

---

## Project structure

```
grades/
├── index.html                      # font links, root div
├── package.json                    # vite/react/typescript/tailwind
├── tailwind.config.js              # font family + ink/accent palette
├── postcss.config.js
├── tsconfig.json
├── vite.config.ts
├── docs/screenshots/               # README assets (regenerable)
├── scripts/
│   └── screenshots.mjs             # puppeteer-core driver: seeds the
│                                   # app, walks 7 states, saves PNGs
└── src/
    ├── main.tsx                    # React root
    ├── App.tsx                     # top-level state, layout, CSV handlers
    ├── index.css                   # base styles, components, print rules
    ├── types.ts                    # AppState, Subject, GradeItem, StudentInfo
    ├── storage.ts                  # localStorage load/save, uid generator
    ├── calculations.ts             # FA/SA/Overall/GPA math
    ├── validation.ts               # sanitisation, name patterns, completeness
    ├── csv.ts                      # export, import, RFC4180-ish parser
    └── components/
        ├── ReportCard.tsx          # top card: title, table, GPA, controls
        ├── SubjectCard.tsx         # one subject: items, weights, totals
        ├── GradeRow.tsx            # one assessment row (name/type/weight/mark)
        ├── NumberInput.tsx         # controlled numeric input with text buffer
        ├── WhatIfBanner.tsx        # off/on explainer banner
        └── SavedIndicator.tsx      # live "Saved Xs ago" pill
```

---

## Tech stack

- **Vite 6** — dev server, build tool
- **React 18** — UI
- **TypeScript 5.7** — types and DX
- **Tailwind CSS 3** — styling (custom `ink` palette, custom component
  layer)
- **Fraunces** — display serif (variable, optical sizes), via Google
  Fonts
- **Hanken Grotesk** — body sans (variable), via Google Fonts

No runtime dependencies beyond React and ReactDOM. CSV import/export,
PDF print, and persistence all use browser-native APIs (`Blob`,
`window.print`, `localStorage`).

---

## Tips and FAQ

**Q: Why do FA weights have to total 60 and SA 40 specifically?**
That's the institutional split this app was built for: formative work
counts for 60% of a subject, summative for 40%. The split is hard-coded
in `src/calculations.ts` (`FA_TARGET = 60`, `SA_TARGET = 40`). Adjust
those constants if your school uses a different split.

**Q: Can I leave a mark blank?**
Yes. A blank mark contributes nothing to the totals. The subject just
won't have a complete picture yet. Useful for projecting before you've
taken every assessment.

**Q: I cleared the input in What-if mode and it stayed empty — is the
real grade lost?**
No. The real grade is preserved in `item.value` separately from the
what-if. The placeholder beneath the empty input shows the real value
as a hint. Toggle What-if off to confirm.

**Q: My PDF still has a localhost URL in the corner.**
That's a browser-level header, not in your document. In Chrome's print
dialog, expand *More settings* and uncheck *Headers and footers*. The
URL, page number, and date string all disappear.

**Q: Does the app work offline?**
After the first load, mostly yes — the React bundle is served by Vite
in development and is purely static in production. Google Fonts will
not load offline unless cached, in which case the system font stack
takes over (`ui-sans-serif`, `Georgia`).

**Q: Where's my data stored?**
`localStorage` under the key `grades:v2` on the origin you're viewing
the app from (e.g. `http://127.0.0.1:5173`). It is **not** synced
across devices or browsers. Export to CSV if you want a portable copy.

**Q: Can I import a Google Sheets / Excel file?**
Save it as **CSV (UTF-8)** first, then use *Import*. Native `.xlsx`
isn't supported (it would require a parser library; CSV keeps the app
dependency-light and the format universally readable).

**Q: How do I change the visual theme?**
Edit the `ink` palette in `tailwind.config.js` and the components
defined under `@layer components` in `src/index.css`. Fonts swap via
the `<link>` in `index.html` and the `fontFamily` map in
`tailwind.config.js`.

---

Built with care for clarity. If you spot a behaviour that feels wrong,
it probably is — open the source and follow the value through
`calculations.ts`; the math is short and unsurprising.
