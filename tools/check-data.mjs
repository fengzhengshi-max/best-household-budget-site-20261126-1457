// Hearth & Ledger — data integrity check. Run: node tools/check-data.mjs
// Proves, from the ledger itself, that every figure the site shows is
// self-consistent. Exits non-zero on the first failure, so a bad edit
// cannot slip through silently.

import {
  FAMILY, CATEGORIES, ACTUALS, PLANNED_BUFFER, TRANSACTIONS,
  TREND_MONTHS, TRENDS, GOALS,
  categoryActual, groupActual, totalActual, totalPlanned,
  plannedBuffer, actualBuffer,
} from "../app/data.js";

let failures = 0;

function check(name, ok, detail) {
  console.log(`${ok ? "ok  " : "FAIL"} ${name}${detail !== undefined ? " — " + detail : ""}`);
  if (!ok) failures++;
}

const income = FAMILY.income;

// 1. Every category's ledger rows sum exactly to its declared actual.
for (const c of CATEGORIES) {
  const sum = categoryActual(c.slug);
  check(`ledger sums to ${c.name} actual`, sum === ACTUALS[c.slug], `$${sum} vs $${ACTUALS[c.slug]}`);
}

// 2. Group totals match the blueprint's 50/30/20 split.
check("needs total is $3,842", groupActual("needs") === 3842, `$${groupActual("needs")}`);
check("wants total is $660", groupActual("wants") === 660, `$${groupActual("wants")}`);
check("savings total is $1,450", groupActual("savings") === 1450, `$${groupActual("savings")}`);

// 3. Planned budgets + planned buffer = income.
check("planned budgets total $5,950", totalPlanned() === 5950, `$${totalPlanned()}`);
check("planned buffer is $590", plannedBuffer() === PLANNED_BUFFER && PLANNED_BUFFER === 590, `$${plannedBuffer()}`);
check("planned + buffer = income", totalPlanned() + plannedBuffer() === income,
  `$${totalPlanned()} + $${plannedBuffer()} = $${income}`);

// 4. Actual spend + leftover buffer = income.
check("actual spend is $5,952", totalActual() === 5952, `$${totalActual()}`);
check("actual buffer is $588", actualBuffer() === 588, `$${actualBuffer()}`);
check("actual + buffer = income", totalActual() + actualBuffer() === income,
  `$${totalActual()} + $${actualBuffer()} = $${income}`);

// 5. November is the last month of every category's six-month trend.
for (const c of CATEGORIES) {
  const trend = TRENDS[c.slug];
  check(`${c.name} trend has ${TREND_MONTHS.length} months`, trend.length === TREND_MONTHS.length);
  check(`${c.name} trend ends at November actual`,
    trend[trend.length - 1] === ACTUALS[c.slug],
    `$${trend[trend.length - 1]} vs $${ACTUALS[c.slug]}`);
  check(`${c.name} trend values are all positive`, trend.every((v) => v > 0));
}

// 6. Goal monthly contributions sum to the savings total.
const goalMonthly = GOALS.reduce((s, g) => s + g.monthly, 0);
check("goal contributions sum to savings", goalMonthly === ACTUALS.savings,
  `$${goalMonthly} vs $${ACTUALS.savings}`);
for (const g of GOALS) {
  check(`goal "${g.name}" saved < target`, g.saved > 0 && g.saved < g.target,
    `$${g.saved} of $${g.target}`);
}

// 7. Ledger hygiene: every row is well formed and dated inside November.
check("ledger has 49 rows", TRANSACTIONS.length === 49, `${TRANSACTIONS.length} rows`);
check("every row has a positive amount",
  TRANSACTIONS.every((t) => Number.isInteger(t[4]) && t[4] > 0));
check("every row's day is in November",
  TRANSACTIONS.every((t) => Number.isInteger(t[0]) && t[0] >= 1 && t[0] <= 30));
check("every row's category exists",
  TRANSACTIONS.every((t) => CATEGORIES.some((c) => c.slug === t[3])));

// 8. Savings rate clears the 20% rule.
const rate = groupActual("savings") / income;
check("savings rate is 22.2%", Math.abs(rate - 1450 / 6540) < 1e-9, `${(rate * 100).toFixed(1)}%`);

if (failures > 0) {
  console.error(`\n${failures} check(s) failed.`);
  process.exit(1);
}
console.log("\nAll data checks passed.");
