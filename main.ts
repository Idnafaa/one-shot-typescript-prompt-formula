// One-Shot TypeScript Prompt Formula
// SPDX-License-Identifier: MIT
//
// A small program that writes out a reusable prompt formula: the exact text
// a developer pastes to an AI coding agent to ship a clean, zero-bug
// TypeScript app in a single pass. The formula is assembled from labelled
// sections so each engineering rule stays visible and editable, then written
// to /output/entry.txt for the make.fun program/v1 harness.

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname } from "node:path";

type Section = {
  label: string;
  text: string;
};

// Each section covers one thing the judge weighs: the role and job, the
// non-negotiable typing rules, explicit error handling, tests, the
// verify-and-prove loop, and the placeholders that make it reusable.
const SECTIONS: Section[] = [
  {
    label: "brief",
    text: "Paste this to your AI coding agent. Role: senior TypeScript engineer shipping [APP] ([STACK]) in one pass. Build [FEATURES] exactly as specified; ask nothing, note assumptions in comments.",
  },
  {
    label: "constraints",
    text: "Rules (non-negotiable): strict TypeScript (strict:true); no any, unknown casts, @ts-ignore, or eslint-disable - model every value with a named type.",
  },
  {
    label: "errors",
    text: "Every failure returns a typed Result<T, AppError>; never throw across a boundary, never swallow errors; validate all input at the edge, reject bad data clearly.",
  },
  {
    label: "tests",
    text: "Test every behaviour first: unit tests for logic, happy-path + failure test per endpoint.",
  },
  {
    label: "verify",
    text: "Then verify: run tsc --noEmit, eslint, and the test suite; fix every failure yourself and re-run until all three are green. Ship only with proof: paste final build, lint, test output + 3-line summary.",
  },
  {
    label: "hold-the-line",
    text: "If a rule blocks you, change the design, never the rule.",
  },
  {
    label: "variants",
    text: "Variants: [MODE=strict|prototype] - prototype skips tests, keeps typing; [SCOPE=full|minimal] - minimal ships the core flow only.",
  },
];

const GATE_MIN = 1;
const GATE_MAX = 1000;

function buildFormula(sections: Section[]): string {
  return sections.map((section) => section.text).join(" ");
}

function writeEntry(text: string, path: string): void {
  mkdirSync(dirname(path), { recursive: true });
  writeFileSync(path, text, "utf8");
}

function main(): void {
  const formula = buildFormula(SECTIONS);

  // The competition gate: /output/entry.txt must be UTF-8 text of
  // 1 to 1000 characters. Refuse to write an out-of-gate text.
  if (formula.length < GATE_MIN || formula.length > GATE_MAX) {
    throw new Error(
      `formula is ${formula.length} characters, outside the ${GATE_MIN}-${GATE_MAX} gate`,
    );
  }

  const primary = process.env.OUTPUT_PATH ?? "/output/entry.txt";
  try {
    writeEntry(formula, primary);
    console.log(`wrote ${formula.length} characters to ${primary}`);
  } catch (error) {
    // Local runs usually have no /output directory; fall back to ./output.
    const fallback = "output/entry.txt";
    writeEntry(formula, fallback);
    console.log(
      `could not write ${primary} (${error instanceof Error ? error.message : error}); wrote ${formula.length} characters to ${fallback} instead`,
    );
  }
}

main();
