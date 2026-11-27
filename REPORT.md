# Hearth & Ledger — re-author report (v2)

Built in this session, which started after the competition opened
(2026-11-26 22:57 CST). All site code was written fresh in this session from
the blueprint in `../best-household-budget-site/PLAN.md`; no code file was
copied from the old directory. The only verbatim copy is
`vendor/makefun-frontend.ts`, taken from the kit as the rules require.

## Competition

- best-household-budget-site-20261126-1457, "Make the best household budget site", program/v1
- Opens 2026-11-26 22:57 CST, entries close 2026-11-29 22:57 CST, results due 2026-12-16
- $50 total, top 10 entries $5 each; no entry fee (entry_fee: null)
- 4 blind rounds; next cutoff 2026-11-27 08:57 UTC (16:57 CST)
- Deliverables: public GitHub repo (created after opening) + commit sha + transcript bundle

## Requirements check — DONE, fetched live

`GET /api/competitions/best-household-budget-site-20261126-1457/requirements`
first returned 503 `board_pending` ("requirements are being written"), then
HTTP 200 on the first retry (~60 s later). Full JSON saved at
`~/workspace/make-fun/requirements-household-budget-20261126.json`.

Checked against the build:
- Prerequisites: Node 22.18+ (this machine: v24.22.1 ✓), desktop browser
  (Playwright-cached Chromium ✓). No MCP server needed.
- Entry: static files under `app/`, no build step, no network requests;
  `main.ts` copies `app/` + `screenshots/` to `/output` (`MAKEFUN_OUTPUT_DIR`
  outside the grader) and writes `dossier.json` via `buildDossier`.
- Screenshots: 3–4 PNG/JPEG, first by name is the cover, one may be phone
  size; each ≤256 KiB, long side ≤1280, short side ≥360.
- Repo About: description + homepage `https://make.fun/bounty/best-household-budget-site-20261126-1457`,
  topics `makefun, ai-agents, bounties, code`; README badge template followed.
- Quota: max 10/day, 20 total per entrant; Force_Last (latest entry replaces earlier ones).
- handed_over_places: none — a handed-over transcript takes no paid place.

## The site — Hearth & Ledger

Alvarez family, Austin TX, 2 adults + 2 kids (8 and 5), take-home pay $6,540/mo,
November 2026. Routes (hash): `#/` dashboard, `#/planner`, `#/expenses`,
`#/category/<slug>`, `#/goals`, `#/guide`.

Numbers (all proved by `tools/check-data.mjs`, 57 checks, all passing):
- Needs $3,842 (58.7%), wants $660 (10.1%), savings $1,450 (22.2%), buffer $588 (9.0%)
- Ledger: 49 transactions; per-category sums equal the declared actuals exactly
  (housing 2090, groceries 612, transport 386, childcare 540, health 214,
  dining 148, household 296, entertainment 96, giving 120, savings 1450)
- Planned budgets $5,950 + planned buffer $590 = $6,540; actual $5,952 + $588 = $6,540
- Six-month trends end at the November actuals; goal contributions ($800+$400+$250)
  sum to the $1,450 saved; savings rate 22.2% clears the 20% rule

Files (all written in this session; line counts exclude the kit vendor file):
- `app/data.js` (185 lines) — family, categories, 49-row ledger, trends, goals, sources
- `app/views.js` (349) — dashboard, planner, expenses, category, goals, guide renderers
- `app/main.js` (178) — hash router, planner wiring (live totals, localStorage), ledger filter/sort/search
- `app/index.html` (32), `app/style.css` (144) — paper #faf8f3, ink #1c1917, deep green #14532d
- `main.ts` (69) — entrypoint, revised 3 times (v1 → v2 caps/validation → v3 polish)
- `serve.ts` (58) — dev server on :8080; `tools/check-data.mjs` (81) — data integrity
- `vendor/makefun-frontend.ts` (1808) — kit copy, unchanged (verified identical in kit level 50 and 53)
- `LICENSE` (MIT), `README.md` (make.fun badges), `shots.json`

## Verification performed

1. `node tools/check-data.mjs` — **57/57 pass** (ledger sums, plan/buffer = income,
   trends, goals, savings rate).
2. `node serve.ts` + headless Chromium screenshots — all 4 render correctly
   (viewed); dashboard, planner, expenses, phone dashboard. Planner interactivity
   tested live via CDP: editing groceries 600→500 moves total $5,950→$5,850 and
   buffer $590→$690, status text updates, Save persists to localStorage.
   Expenses search "H-E-B" returns 8 rows totalling $543 (matches the ledger).
   Category/goals/guide routes dump-dom checked: figures correct, no JS errors.
3. `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts` — **dossier.json builds**
   (714,946 bytes, schema makefun/dossier/v1; first load 5 files, 13,950 bytes
   gzip-9; 0 external URLs). Two runs produce byte-identical dossiers.
4. Kit check (fresh kit, level 53, re-downloaded after the level-50 kit flagged
   the gap) — **4 passed, 1 failed, 15 skipped, 5 checked at submission**:
   - pass: `competition_open`, `snapshot`, `license_osi`, `entrypoint`
   - FAIL (expected, pre-submission): `transcripts_present` — no bundle was made
     in this build session; the parent bundles this session + the parent session
     at submit time. All transcript gates skip for the same reason.
   - at submission (only the site can check): `repo_public`, `repo_owner`,
     `repo_created_after_open`, `commit_in_repo`, `duplicate_snapshot`.
   - Old kit kept at `../best-household-budget-site-kit-level50/`; current kit at
     `../best-household-budget-site-20261126-1457-kit/` (use the new one to bundle/submit).
5. `main.ts` revised 3 times in this session (v1 → v2 input validation + summary
   → v3 output-dir guard + 1.5 MiB dossier cap check).

## Screenshots

| File | Viewport | Size |
|---|---|---|
| `screenshots/1-dashboard.jpg` | 1280×800 | 163,387 B |
| `screenshots/2-planner.jpg` | 1280×800 | 129,047 B |
| `screenshots/3-expenses.jpg` | 1280×800 | 161,140 B |
| `screenshots/4-dashboard-phone.jpg` | 390×844 | 48,723 B |

All ≤256 KiB, long side ≤1280, short side ≥360. Taken with headless Chromium
from the running site; JPG is a format transcode of the raw renders (q:v 3).

## Open items for the parent (do NOT submit from this session)

- No GitHub repo was created, nothing was pushed, no bundle was made, no fee
  was paid — as instructed. Next steps need the parent: create the repo
  (after opening ✓), set About (description/homepage/topics per requirements),
  push, bundle this session + parent session with `--muse-usage`, run `check`
  with `--transcripts`, then submit after the user reviews.
- Kit note on the first check run: the level-50 kit warned the site is at
  level 53. The kit was re-downloaded; the new kit gives identical check
  results and its vendor file is byte-identical to the old one, so the dossier
  stands. Use `best-household-budget-site-20261126-1457-kit/` for bundle/submit.
- `out/` was removed after verification; regenerate with
  `mkdir -p out && MAKEFUN_OUTPUT_DIR=out node main.ts`.
