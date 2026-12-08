// One-Shot TypeScript Prompt Formula — entry generator.
// SPDX-License-Identifier: MIT
//
// Running this file produces the competition entry: a single paste-ready
// prompt that tells an AI coding agent how to deliver a clean TypeScript
// app in one pass. The prompt is stitched together from short labelled
// chunks, checked against the 1–1000 character gate, and saved to
// /output/entry.txt (or ./output/entry.txt when /output is unavailable).

import { mkdirSync, writeFileSync } from "node:fs";
import { dirname, resolve } from "node:path";

// Each chunk is a [name, wording] pair. The name exists only so the rules
// stay easy to find while editing; the entry itself is the wordings joined
// with single spaces, in this order.
const CHUNKS: ReadonlyArray<readonly [string, string]> = [
  [
    "brief",
    "Paste this to your AI coding agent. Role: senior TypeScript engineer shipping [APP] ([STACK]) in one pass. Build [FEATURES] exactly as specified; ask nothing, note assumptions in comments.",
  ],
  [
    "constraints",
    "Rules (non-negotiable): strict TypeScript (strict:true); no any, unknown casts, @ts-ignore, or eslint-disable - model every value with a named type.",
  ],
  [
    "errors",
    "Every failure returns a typed Result<T, AppError>; never throw across a boundary, never swallow errors; validate all input at the edge, reject bad data clearly.",
  ],
  [
    "tests",
    "Test every behaviour first: unit tests for logic, happy-path + failure test per endpoint.",
  ],
  [
    "verify",
    "Then verify: run tsc --noEmit, eslint, and the test suite; fix every failure yourself and re-run until all three are green. Ship only with proof: paste final build, lint, test output + 3-line summary.",
  ],
  [
    "hold-the-line",
    "If a rule blocks you, change the design, never the rule.",
  ],
  [
    "variants",
    "Variants: [MODE=strict|prototype] - prototype skips tests, keeps typing; [SCOPE=full|minimal] - minimal ships the core flow only.",
  ],
];

function stitch(chunks: ReadonlyArray<readonly [string, string]>): string {
  return chunks.map(([, wording]) => wording).join(" ");
}

// Bounds from the competition gate: the entry must be non-empty and no
// longer than a thousand characters.
const MIN_CHARS = 1;
const MAX_CHARS = 1000;

function withinGate(text: string): boolean {
  return text.length >= MIN_CHARS && text.length <= MAX_CHARS;
}

function save(text: string, target: string): void {
  mkdirSync(dirname(resolve(target)), { recursive: true });
  writeFileSync(target, text, "utf8");
}

function run(): void {
  const entry = stitch(CHUNKS);

  // Refuse to write an out-of-gate entry rather than submitting bad text.
  if (!withinGate(entry)) {
    throw new Error(
      `entry is ${entry.length} characters, outside the ${MIN_CHARS}-${MAX_CHARS} gate`,
    );
  }

  const primary = process.env.OUTPUT_PATH ?? "/output/entry.txt";
  try {
    save(entry, primary);
    console.log(`wrote ${entry.length} characters to ${primary}`);
  } catch (cause) {
    // Local runs usually have no /output directory; fall back to ./output.
    const fallback = "output/entry.txt";
    save(entry, fallback);
    const reason = cause instanceof Error ? cause.message : String(cause);
    console.log(
      `could not write ${primary} (${reason}); wrote ${entry.length} characters to ${fallback} instead`,
    );
  }
}

run();
