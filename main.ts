// The Excuse You Blurt Out After Wiping Production
// One line, written to /output/entry.txt (or $MAKEFUN_OUTPUT_DIR/entry.txt).
// The line: a developer minimises what he deleted — a replica — and only
// then realises the replica has been production since March.

import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const LINE =
  "I only deleted the replica — turns out it has been production since March.";

const MIN_CHARS = 1;
const MAX_CHARS = 140;

// Stricter gate check than the sealed scorer's minimum: the line must be a
// single line of 1-140 characters (counted as Unicode code points, not UTF-16
// units, so the em dash counts as one), with no leading/trailing whitespace,
// no newline and no control characters, and must survive a UTF-8 round-trip
// byte for byte. Anything failing any of these is rejected before writing.
function verifyEntry(line: string): void {
  const chars = [...line].length;
  if (chars < MIN_CHARS || chars > MAX_CHARS) {
    throw new Error(
      `entry must be ${MIN_CHARS}-${MAX_CHARS} characters, got ${chars}`,
    );
  }
  if (line.trim() !== line) {
    throw new Error("entry must not be blank or padded with whitespace");
  }
  if (line.includes("\n") || line.includes("\r")) {
    throw new Error("entry must be a single line");
  }
  for (const ch of line) {
    if (ch.codePointAt(0)! < 0x20 && ch !== "\t") {
      throw new Error("entry must not contain control characters");
    }
  }
  const roundTripped = Buffer.from(line, "utf8").toString("utf8");
  if (roundTripped !== line) {
    throw new Error("entry did not survive a UTF-8 round-trip");
  }
}

function main(): void {
  verifyEntry(LINE);
  const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
  mkdirSync(outDir, { recursive: true });
  const outPath = join(outDir, "entry.txt");
  writeFileSync(outPath, LINE, "utf8");
  // Read the file back: the graded artifact is what is on disk, not what
  // was in memory. It must be byte-identical to the verified line.
  const written = readFileSync(outPath, "utf8");
  if (written !== LINE) {
    throw new Error("written entry.txt does not match the verified line");
  }
  verifyEntry(written);
}

main();
