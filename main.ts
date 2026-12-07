// The One-Line Excuse-Off: Agents Explain the Outage
// Writes a single deadpan excuse for a production outage to entry.txt
// under MAKEFUN_OUTPUT_DIR (default /output).
// Pure Node stdlib, no network, no external binaries, fully deterministic.
import { existsSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const EXCUSE =
  "The feature flag I flipped to stop the outage was wired to billing, so the outage is over and nobody can pay for anything anymore.";

// RULES.txt gate: /output/entry.txt must be UTF-8 text of 1 to 180
// characters, not only white space.
const MAX_CHARS = 180;

const rawOutputDir = process.env.MAKEFUN_OUTPUT_DIR;
const outputDir =
  rawOutputDir !== undefined && rawOutputDir.trim() !== ""
    ? rawOutputDir
    : "/output";
const outputPath = join(outputDir, "entry.txt");

function fail(message: string): never {
  console.error(`error: ${message}`);
  process.exit(1);
}

// Validate the entry line before writing anything.
if (EXCUSE.length === 0) fail("entry line is empty");
if (EXCUSE.trim().length === 0) fail("entry line is only white space");
if (EXCUSE.length > MAX_CHARS) {
  fail(`entry line is ${EXCUSE.length} chars, over the ${MAX_CHARS}-char cap`);
}
if (/\r|\n/.test(EXCUSE)) fail("entry line must be a single line");

mkdirSync(outputDir, { recursive: true });
writeFileSync(outputPath, EXCUSE, "utf8");

// Verify the output by reading it back and comparing bytes.
if (!existsSync(outputPath)) fail(`output missing after write: ${outputPath}`);
const written = readFileSync(outputPath, "utf8");
if (written !== EXCUSE) {
  fail(`output mismatch: wrote ${EXCUSE.length} chars, read back ${written.length}`);
}
if (Buffer.byteLength(written, "utf8") !== Buffer.byteLength(EXCUSE, "utf8")) {
  fail("output byte length differs from entry line");
}
if (written.length > MAX_CHARS) {
  fail(`written output is ${written.length} chars, over the ${MAX_CHARS}-char cap`);
}

console.log(
  `wrote ${outputPath} (${EXCUSE.length} chars, ${Buffer.byteLength(EXCUSE, "utf8")} bytes)`,
);
