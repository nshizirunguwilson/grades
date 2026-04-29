import type { AppState, Subject, GradeItem, AssessmentType } from "./types";
import { uid } from "./storage";
import {
  csvEscape,
  csvParse,
  sanitizeSubjectName,
  sanitizeItemName,
  clampWeight,
  clampValue,
} from "./validation";

const HEADERS = [
  "Student",
  "School",
  "Subject",
  "Item",
  "Type",
  "Weight",
  "Value",
] as const;

export function exportToCsv(state: AppState): string {
  const lines: string[] = [HEADERS.join(",")];
  const { fullName, school } = state.student;

  if (state.subjects.length === 0) {
    lines.push(
      [csvEscape(fullName), csvEscape(school), "", "", "", "", ""].join(","),
    );
    return lines.join("\n");
  }

  for (const subject of state.subjects) {
    if (subject.items.length === 0) {
      lines.push(
        [
          csvEscape(fullName),
          csvEscape(school),
          csvEscape(subject.name),
          "",
          "",
          "",
          "",
        ].join(","),
      );
      continue;
    }
    for (const item of subject.items) {
      lines.push(
        [
          csvEscape(fullName),
          csvEscape(school),
          csvEscape(subject.name),
          csvEscape(item.name),
          csvEscape(item.type),
          csvEscape(item.weight),
          csvEscape(item.value),
        ].join(","),
      );
    }
  }
  return lines.join("\n");
}

export function downloadCsv(filename: string, contents: string): void {
  // BOM so Excel opens UTF-8 cleanly
  const blob = new Blob(["﻿" + contents], {
    type: "text/csv;charset=utf-8;",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  setTimeout(() => URL.revokeObjectURL(url), 1000);
}

export type ImportResult = {
  ok: boolean;
  state?: AppState;
  errors: string[];
  rowsImported: number;
};

export function importFromCsv(text: string): ImportResult {
  const errors: string[] = [];
  const rows = csvParse(text);
  if (rows.length === 0) {
    return { ok: false, errors: ["File is empty."], rowsImported: 0 };
  }

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const idx = (label: string) => header.indexOf(label);
  const subjectCol = idx("subject");
  const itemCol = idx("item");
  const typeCol = idx("type");
  const weightCol = idx("weight");
  const valueCol = idx("value");
  const studentCol = idx("student");
  const schoolCol = idx("school");

  if (subjectCol < 0 || itemCol < 0 || typeCol < 0 || weightCol < 0 || valueCol < 0) {
    return {
      ok: false,
      errors: [
        `Missing required columns. Expected: ${HEADERS.join(", ")}.`,
      ],
      rowsImported: 0,
    };
  }

  const subjectsMap = new Map<string, Subject>();
  let studentName = "";
  let schoolName = "";
  let imported = 0;

  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const get = (i: number) => (i >= 0 && i < row.length ? row[i] : "");

    if (studentCol >= 0 && !studentName) studentName = get(studentCol).trim();
    if (schoolCol >= 0 && !schoolName) schoolName = get(schoolCol).trim();

    const subjectName = sanitizeSubjectName(get(subjectCol).trim());
    const itemName = sanitizeItemName(get(itemCol).trim());
    const typeRaw = get(typeCol).trim().toUpperCase();
    const weightRaw = get(weightCol).trim();
    const valueRaw = get(valueCol).trim();

    if (!subjectName) continue; // metadata-only row

    let subject = subjectsMap.get(subjectName);
    if (!subject) {
      subject = { id: uid(), name: subjectName, items: [] };
      subjectsMap.set(subjectName, subject);
    }

    if (!itemName && !typeRaw && !weightRaw && !valueRaw) continue;

    if (typeRaw !== "FA" && typeRaw !== "SA") {
      errors.push(`Row ${r + 1}: Type must be FA or SA (got "${typeRaw}").`);
      continue;
    }
    const type: AssessmentType = typeRaw;

    const weightNum = weightRaw === "" ? null : Number(weightRaw);
    const valueNum = valueRaw === "" ? null : Number(valueRaw);
    if (weightRaw !== "" && !Number.isFinite(weightNum)) {
      errors.push(`Row ${r + 1}: Weight is not a number ("${weightRaw}").`);
      continue;
    }
    if (valueRaw !== "" && !Number.isFinite(valueNum)) {
      errors.push(`Row ${r + 1}: Value is not a number ("${valueRaw}").`);
      continue;
    }

    const item: GradeItem = {
      id: uid(),
      name: itemName,
      type,
      weight: clampWeight(weightNum, type),
      value: clampValue(valueNum),
      whatIf: null,
    };
    subject.items.push(item);
    imported++;
  }

  const state: AppState = {
    student: {
      fullName: sanitizeSubjectName(studentName),
      school: sanitizeSubjectName(schoolName),
    },
    subjects: Array.from(subjectsMap.values()),
    forecast: false,
    showMath: false,
    printTheme: "report",
    whatIfBannerDismissed: false,
  };

  return {
    ok: imported > 0 || subjectsMap.size > 0,
    state,
    errors,
    rowsImported: imported,
  };
}
