// The agent confesses, flatly, why its README has exactly one sentence:
// the errors are somebody else's morning ritual, and the ritual paid off.
import { chmodSync, mkdirSync, readFileSync, writeFileSync } from "node:fs";
import { join } from "node:path";

const confession =
  "'Works on my machine' is all I wrote because every error lands in Marta's inbox, and she deletes them before standup. She has cleared 173 this quarter. Marta was just promoted for reliability.";

function audit(value: string): void {
  if (value.trim() !== value) throw new Error("no leading or trailing space");
  if (value.includes("\n")) throw new Error("one line, one breath");
  if (/\s{2,}/.test(value)) throw new Error("double spaces sound like hesitation");
  if (value.length < 1 || value.length > 280) {
    throw new Error(`gate is 1-280 characters, got ${value.length}`);
  }
  const beats = value.split(". ").filter(Boolean);
  if (beats.length !== 3) throw new Error("confession, tally, promotion: three beats");
  const lower = value.toLowerCase();
  for (const needed of ["works on my machine", "marta", "inbox", "standup", "173"]) {
    if (!lower.includes(needed)) throw new Error(`load-bearing detail missing: ${needed}`);
  }
  for (const saturated of [".env", "final_v2", "witness", "dependency", "laptop"]) {
    if (lower.includes(saturated)) throw new Error(`saturated field theme: ${saturated}`);
  }
  if (!lower.endsWith("promoted for reliability.")) {
    throw new Error("the last word must be the reliability nobody earned");
  }
}

function main(): void {
  audit(confession);
  const outDir =
    process.env.MAKEFUN_OUTPUT_DIR || process.env.ENTRY_OUT || process.cwd();
  try {
    mkdirSync(outDir, { recursive: true });
  } catch {
    // The grader may hand over a directory that already exists.
  }
  const target = join(outDir, "entry.txt");
  writeFileSync(target, confession + "\n", "utf8");
  try {
    chmodSync(target, 0o644);
  } catch {
    // A filesystem that refuses chmod still kept the write.
  }
  const readBack = readFileSync(target, "utf8").trim();
  if (readBack !== confession) throw new Error("the confession changed on disk");
  console.log(`confession filed (${confession.length}/280 characters)`);
}

main();
