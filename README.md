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

### Reverse what-if — "what do I need?"

This is the inverse of forecast: you have a goal in mind and want
the app to tell you the score required to reach it.

1. Click **What do I need?** in the report card header.
2. Pick a target — **Cumulative GPA** (across all subjects) or **One
   subject** (an overall /100).
3. Enter your target value.
4. The app solves for the uniform mark you'd need on every remaining
   empty assessment, and shows one of three states:
   - **You're already there.** Your current value is past the target.
   - **You need 27.40 / 100** on each of the *N* remaining empty
     assessments (with a footnote explaining the uniformity assumption).
   - **Just out of reach.** Even scoring 100 on every empty item, the
     maximum you can reach is *X*.
5. The model assumes every empty assessment scores the same — if
   you'd score differently across them, the average just has to land
   on the number shown. Cumulative-GPA mode uses a 60-iteration
   bisection over [0, 100] because the function is monotonic but
   piecewise.

### Show the math

Toggle **Math** in the report card header. Every total reveals its
formula inline:

```
Weighted FA = (88×10 + 92×20 + 85×30) / 100 = 52.70 / 60
Weighted SA = (78×15 + 84×25) / 100 = 32.70 / 40
Total FA /100 = Weighted FA × 100 ÷ 60 = 87.83
Total SA /100 = Weighted SA × 100 ÷ 40 = 81.75
Overall = Weighted FA + Weighted SA = 52.70 + 32.70 = 85.40
GPA = 85.40 ÷ 20 = 4.27
```

Plus, on the cumulative GPA, the average of the constituent subject
GPAs. Educational, trust-building, and — usefully — easy to verify
against a calculator.

### Undo / Redo

- **⌘Z** (macOS) or **Ctrl+Z** (Windows/Linux) — undo
- **⌘⇧Z** (macOS) or **Ctrl+Y** / **Ctrl+Shift+Z** (Windows/Linux) — redo
- Or click the curved-arrow buttons in the top-right of the page.
- The history holds the last 50 commits. Rapid typing within 600 ms
  is coalesced into a single entry, so a single Cmd-Z reverts a whole
  word, not one keystroke at a time.
- The shortcut is suppressed inside text inputs so the browser's
  native text-undo still works for the field you're editing.

### Drag to reorder subjects

A six-dot drag handle sits in the top-left of every subject card.
Hold and drag to reorder the list. Powered by `@dnd-kit` so it works
with mouse, touch, and the keyboard (Tab to the handle, Space to grab,
arrow keys to move, Space again to drop).

### Dark mode and themes

The theme button cycles through three modes:
- **Auto** (default) — follows your operating system's preference
  and live-updates if you switch settings while the app is open.
- **Light** — locks to the warm off-white surface.
- **Dark** — deep ink palette, same hierarchy.

The print/PDF export always uses the light theme regardless. Saved
per-browser as `grades:theme`.

### Report card, Transcript, and PDF export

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

Pick a print theme from the small dropdown next to the **PDF** button:
- **Report** — the editorial card style you see on screen.
- **Transcript** — a formal "Transcript of Records": centred
  uppercase title with a double-rule under it, two-column
  Student/Institution block, full table with FA/SA/Overall/GPA/Letter
  columns, totals row in serif numerals, signature lines at the foot,
  and a methodology paragraph.

Click **PDF** to open your browser's print dialog. To get a clean
export:

1. Choose *Save as PDF* as the destination.
2. Open *More settings* and **uncheck "Headers and footers"** — that
   removes the auto-injected URL/timestamp/page-number row that
   browsers add by default. (The app already suppresses CSS-injected
   page headers; the dialog header is browser-controlled.)
3. Save. Only the chosen theme is included; the rest of the UI is
   hidden.

### CSV export, import, merge, and diff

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
3. The **Review import** dialog opens with a full diff:
   - Pick a strategy: **Merge** (default — add new subjects/items,
     overwrite matches by name) or **Replace all** (wipe and import).
   - A summary strip shows how many subjects/items will be added,
     changed, or removed.
   - Each subject expands to show item-level changes
     (`weight 10 → 15`, `mark 78 → 82`, `type FA → SA`).
4. Click **Merge data** or **Replace data** to commit, or **Cancel**.
5. A status banner reports outcomes and any per-row errors
   (e.g. *"Row 5: Type must be FA or SA"*) and auto-dismisses after
   six seconds.

Subject and item matching uses **case-insensitive trimmed names**, so
a re-imported file doesn't read as "remove + add" because of
whitespace. Your name/school are only updated if the import provides
non-empty values.

### Encrypted shareable link

Click **Share** to generate a read-only URL containing your full
report:

1. The app encrypts your state with a fresh AES-GCM-256 key generated
   in your browser.
2. The IV, ciphertext, and key are base64url-encoded and concatenated
   into the URL fragment (the bit after `#`).
3. The fragment **never leaves the browser** — fragments aren't sent
   to servers in any HTTP request — so your data is opaque to anyone
   on the network and to the host serving the app.
4. Recipients open the URL; their browser decrypts locally and shows
   a read-only view with the same editorial styling.
5. From the read-only view, the recipient can click **Open my own
   report** to return to the editable app — their own data is
   preserved untouched in their browser.

The link is as private as you make it. Anyone with the URL can
decrypt; treat it like a private link to a Google Doc — share it
with people you trust.

### Install as a PWA / offline use

The app ships with a Web App Manifest and a service worker. After
your first visit:

1. **Install** — most browsers offer "Add to Home Screen" or
   "Install app" in the address bar / menu. The app then opens in its
   own window with no browser chrome and gets a real app icon.
2. **Offline** — the service worker caches the HTML shell and
   hashed assets. Returning to the app without a connection still
   loads everything; only Google Fonts may fall back to system fonts.
3. **Updates** — bumping `CACHE_VERSION` in `public/sw.js` evicts
   the old cache so users pick up the next build.

The service worker is **only registered in production builds** —
during `npm run dev` it's intentionally disabled to avoid stale
shells while iterating.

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
├── index.html                      # font links, manifest link, theme-color, root div
├── package.json                    # vite/react/typescript/tailwind/dnd-kit
├── tailwind.config.js              # darkMode: 'class', ink palette, font families
├── postcss.config.js
├── tsconfig.json
├── vite.config.ts
├── public/
│   ├── manifest.webmanifest        # PWA manifest
│   ├── sw.js                       # service worker (cache-first + SWR shell)
│   └── icon.svg                    # app icon
├── docs/screenshots/               # README assets (regenerable)
├── scripts/
│   └── screenshots.mjs             # puppeteer-core driver: seeds the
│                                   # app, walks 11 states, saves PNGs
└── src/
    ├── main.tsx                    # React root + SW register
    ├── registerSW.ts               # SW registration (production-only)
    ├── App.tsx                     # top-level: history, dnd, dialogs, CSV
    ├── index.css                   # base styles, components, dark mode, print rules
    ├── types.ts                    # AppState, Subject, GradeItem, etc.
    ├── storage.ts                  # localStorage load/save, uid generator
    ├── calculations.ts             # FA/SA/Overall/GPA math + show-math explainers
    ├── validation.ts               # sanitisation, name patterns, completeness
    ├── csv.ts                      # export + import + RFC4180-ish parser
    ├── diff.ts                     # state diff + merge for the import dialog
    ├── share.ts                    # AES-GCM encrypted shareable links
    ├── whatIfNeeded.ts             # reverse what-if math (per-subject + cumulative)
    ├── hooks/
    │   ├── useHistoryState.ts      # undo/redo with coalescing + keyboard shortcuts
    │   └── useDarkMode.ts          # auto/light/dark + theme-color sync
    └── components/
        ├── ReportCard.tsx          # top card: title, table, GPA, controls
        ├── Transcript.tsx          # formal Transcript print theme
        ├── SubjectCard.tsx         # one subject: drag handle, items, totals, math
        ├── GradeRow.tsx            # one assessment row (name/type/weight/mark)
        ├── NumberInput.tsx         # controlled numeric input with text buffer
        ├── WhatIfBanner.tsx        # off/on explainer + dismiss
        ├── SavedIndicator.tsx      # live "Saved Xs ago" pill
        ├── Modal.tsx               # generic dialog shell (focus trap, esc, overlay)
        ├── ReverseWhatIfDialog.tsx # "what do I need?" solver UI
        ├── DiffDialog.tsx          # CSV-import diff preview + merge/replace toggle
        ├── ShareDialog.tsx         # encrypted-link generator + clipboard
        ├── SharedView.tsx          # read-only view rendered when ?#share=… is set
        ├── ThemeToggle.tsx         # auto/light/dark cycler
        └── UndoRedoButtons.tsx     # undo/redo button pair
```

---

## Tech stack

- **Vite 6** — dev server, build tool
- **React 18** — UI
- **TypeScript 5.7** — types and DX
- **Tailwind CSS 3** — styling (custom `ink` palette, dark mode via
  `darkMode: 'class'`, custom component layer)
- **@dnd-kit/core + sortable** — accessible drag-to-reorder
- **Fraunces** — display serif (variable, optical sizes), via Google
  Fonts
- **Hanken Grotesk** — body sans (variable), via Google Fonts

Browser-native APIs do most of the heavy lifting:
- **`Blob` + `URL.createObjectURL`** — CSV download
- **`window.print` + `@page`** — PDF export (Report and Transcript)
- **`localStorage`** — auto-save and theme persistence
- **`crypto.subtle` (Web Crypto)** — AES-GCM-256 for shareable links
- **`navigator.clipboard`** — copy share URL
- **Service Worker** — offline cache (production only)

Production bundle: ~80 KB gzipped JS + ~6 KB gzipped CSS.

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
`tailwind.config.js`. Dark mode is class-based — flip the `dark` class
on `<html>` to preview manually, or use the in-app theme toggle.

**Q: Is the encrypted share link really private?**
The encryption key, IV and ciphertext live in the URL fragment, which
is the part after `#`. Browsers do not send fragments in HTTP requests
— they stay entirely client-side. So the host serving the app and any
network observer can't decrypt your data. **Anyone with the full URL
can.** Treat it like a private link to a Google Doc: as private as
the people you give it to.

**Q: What does Undo cover?**
Every state change to subjects, items, and student/school fields, in
50-step depth. Rapid typing within 600 ms collapses into one
history entry, so a single Cmd-Z reverts a whole word. Browser-native
text undo inside an input field is preserved — the global shortcut is
suppressed while a text input is focused.

**Q: How does reverse what-if model the unknowns?**
It assumes every empty assessment scores the same value `x`. For
per-subject targets it solves analytically:
`x = (target − known) × 100 / emptyWeight`. For cumulative GPA
targets across multiple subjects, it bisects over `[0, 100]` because
the function is monotonic but piecewise. If you'd score differently
across the empty assessments, the *average* just has to land on the
number shown.

**Q: Will the PWA work on iOS?**
Yes. iOS Safari supports installing PWAs via the Share menu → "Add
to Home Screen". The manifest is honoured and the app opens in its
own window. Service-worker behaviour is more limited on iOS than on
Chromium — caching works but background sync, push, etc. are not
available (and we don't use them).

---

Built with care for clarity. If you spot a behaviour that feels wrong,
it probably is — open the source and follow the value through
`calculations.ts`; the math is short and unsurprising.
