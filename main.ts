// Hearth & Ledger — the hand-in program.
//
// The site is static files under app/ (no build step) with 3–4 screenshots
// under screenshots/. This program hands it in: it copies app/ and
// screenshots/ from beside this file to /output and writes
// /output/dossier.json, the summary the judge reads (the screenshots, and
// a text of the site), with buildDossier from vendor/makefun-frontend.ts.
//
// Outside the grader's container, MAKEFUN_OUTPUT_DIR stands in for /output:
//   mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts
//
// Nothing it runs, styles or shows loads over the network, and nothing
// here fetches anything either: the dossier is computed from local files.

import { cpSync, existsSync, mkdirSync, readdirSync, statSync, writeFileSync } from "node:fs";
import { dirname, join, resolve } from "node:path";
import { fileURLToPath } from "node:url";
import { buildDossier } from "./vendor/makefun-frontend.ts";

const here = dirname(fileURLToPath(import.meta.url));
const out = process.env.MAKEFUN_OUTPUT_DIR ?? "/output";

// Never hand the entry into itself: an output directory equal to the
// repository would copy the dossier over the sources it describes.
if (resolve(out) === resolve(here)) {
  throw new Error("MAKEFUN_OUTPUT_DIR must not be the repository itself — use out/ or /output");
}

// Fail early, with a plain sentence, when the entry is incomplete: a
// missing app/ or screenshots/ would otherwise hand in a broken dossier.
const appDir = join(here, "app");
const shotsDir = join(here, "screenshots");
if (!existsSync(appDir) || !statSync(appDir).isDirectory()) {
  throw new Error("no app/ directory beside main.ts — nothing to hand in");
}
if (!existsSync(shotsDir) || !statSync(shotsDir).isDirectory()) {
  throw new Error("no screenshots/ directory beside main.ts — the entry needs 3 or 4 screenshots");
}
const shots = readdirSync(shotsDir).filter((f) => !f.startsWith("."));
if (shots.length < 3 || shots.length > 4) {
  throw new Error(`screenshots/ holds ${shots.length} images — the entry needs 3 or 4`);
}

mkdirSync(join(out, "app"), { recursive: true });
mkdirSync(join(out, "screenshots"), { recursive: true });
cpSync(appDir, join(out, "app"), { recursive: true });
cpSync(shotsDir, join(out, "screenshots"), { recursive: true });

// The scorer's own caps: only text_max_bytes shapes the bytes; the others
// refuse an entry the scorer would refuse (more than 4 screenshots or one
// over 256 KiB; more than 993 files and directories in app/ or 16 MiB of
// app files).
const dossier = buildDossier(out, {
  text_max_bytes: 163840,
  screenshots: { max: 4, max_bytes: 262144 },
  app_max_files: 993,
  app_max_bytes: 16777216,
});
// The gate refuses a dossier over 1.5 MiB; fail here, in plain words,
// rather than handing in one the scorer would refuse.
if (Buffer.byteLength(dossier) > 1572864) {
  throw new Error(`dossier.json is ${Buffer.byteLength(dossier)} bytes — over the 1.5 MiB gate cap`);
}
writeFileSync(join(out, "dossier.json"), dossier);

const appFiles = readdirSync(join(out, "app"));
console.log(`Hearth & Ledger handed in to ${out}`);
console.log(`  app/: ${appFiles.length} top-level entries, ${shots.length} screenshots`);
console.log(`  dossier.json: ${Buffer.byteLength(dossier)} bytes`);
