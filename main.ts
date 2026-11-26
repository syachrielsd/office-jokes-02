import { createHash } from "node:crypto";
import { mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

// The entry: one single-line joke about office life (134 chars).
const LINE =
  "Every Friday the office printer jams on page 47 of 48, and all 12 of us crowd round it swearing because HR logged it as team-building.";

const outDir = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";
const outPath = join(outDir, "entry.txt");

// Gate, enforced in code: exactly one line, 1-199 chars, not whitespace-only.
if (LINE.length < 1 || LINE.length > 199) {
  throw new Error(`line is ${LINE.length} chars, must be 1-199`);
}
if (LINE.trim().length === 0) {
  throw new Error("line is whitespace-only");
}
if (LINE.includes("\n") || LINE.includes("\r")) {
  throw new Error("line must be exactly one line");
}

mkdirSync(outDir, { recursive: true });
writeFileSync(outPath, LINE, "utf8");

// Read back and verify byte-identical, then report its sha256.
const back = readFileSync(outPath, "utf8");
if (back !== LINE) {
  throw new Error("read-back mismatch: entry.txt differs from LINE");
}
if (Buffer.byteLength(back, "utf8") !== Buffer.byteLength(LINE, "utf8")) {
  throw new Error("read-back mismatch: byte length differs");
}
if (back.endsWith("\n") || back.endsWith("\r")) {
  throw new Error("entry.txt must not end with a newline");
}
const sha256 = createHash("sha256").update(back, "utf8").digest("hex");
console.log(`wrote ${outPath}: ${LINE.length} chars, sha256 ${sha256}`);
