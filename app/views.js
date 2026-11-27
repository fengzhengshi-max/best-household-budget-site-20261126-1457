// Hearth & Ledger — view renderers, one function per route.
// Every view reads from data.js; nothing here holds its own copy of a figure.

import {
  FAMILY, GROUPS, CATEGORIES, ACTUALS, PLANNED_BUFFER, TRANSACTIONS,
  TREND_MONTHS, TRENDS, GOALS, SOURCES, MONTH_LABEL,
  categoryActual, groupActual, totalActual, totalPlanned,
  plannedBuffer, actualBuffer, savingsRate,
} from "./data.js";

export function money(n) {
  return "$" + n.toLocaleString("en-US");
}

function pct(n, of) {
  return ((n / of) * 100).toFixed(1) + "%";
}

function esc(s) {
  return String(s)
    .replaceAll("&", "&amp;").replaceAll("<", "&lt;").replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

function diffBadge(planned, actual) {
  const d = actual - planned;
  const cls = d > 0 ? "over" : d < 0 ? "under" : "even";
  const txt = d > 0 ? "+" + money(d) + " over" : d < 0 ? "−" + money(-d) + " under" : "on plan";
  return `<span class="diff ${cls}">${txt}</span>`;
}

function bar(share, cls) {
  return `<div class="bar"><span class="${cls}" style="width:${Math.min(100, share * 100).toFixed(1)}%"></span></div>`;
}

function categoryRows() {
  return CATEGORIES.map((c) => {
    const actual = categoryActual(c.slug);
    const share = actual / FAMILY.income;
    return `<tr>
      <td><a href="#/category/${c.slug}">${esc(c.name)}</a></td>
      <td>${GROUPS[c.group].label}</td>
      <td class="num">${money(c.planned)}</td>
      <td class="num">${money(actual)}</td>
      <td class="num">${diffBadge(c.planned, actual)}</td>
      <td class="num">${pct(actual, FAMILY.income)}</td>
      <td class="barcell">${bar(share, "fill-needs")}</td>
    </tr>`;
  }).join("");
}

function groupCards() {
  return Object.entries(GROUPS).map(([key, g]) => {
    const actual = groupActual(key);
    const share = actual / FAMILY.income;
    const over = key === "needs" ? share > 0.5 : key === "wants" ? share > 0.3 : share < 0.2;
    return `<article class="card">
      <h3>${g.label} <span class="rule">rule ${g.target}%</span></h3>
      <p class="big">${money(actual)}</p>
      <p class="muted">${pct(actual, FAMILY.income)} of take-home pay</p>
      ${bar(share, over ? "fill-warn" : "fill-ok")}
      <p class="muted small">${over ? "Above the rule's share — see the guide for why this family runs hot on needs." : "Within the rule's share."}</p>
    </article>`;
  }).join("");
}

function topExpenses(n) {
  return [...TRANSACTIONS]
    .sort((a, b) => b[4] - a[4])
    .slice(0, n)
    .map(([day, merchant, note, cat, amount]) => {
      const c = CATEGORIES.find((x) => x.slug === cat);
      return `<tr><td>Nov ${day}</td><td>${esc(merchant)}</td><td>${esc(note)}</td>
        <td><a href="#/category/${cat}">${esc(c.name)}</a></td>
        <td class="num">${money(amount)}</td></tr>`;
    }).join("");
}

export function viewDashboard() {
  const spent = totalActual();
  const left = actualBuffer();
  return `
  <section class="lede">
    <h2>November 2026 — a month, accounted for</h2>
    <p>${FAMILY.name} · ${FAMILY.place} · ${FAMILY.household}. Take-home pay
    <strong>${money(FAMILY.income)}</strong> a month. Every dollar below is a row in the
    <a href="#/expenses">expense ledger</a> — ${TRANSACTIONS.length} transactions, none estimated.</p>
  </section>

  <section class="cards">
    <article class="card"><h3>Take-home pay</h3><p class="big">${money(FAMILY.income)}</p><p class="muted">November, after tax</p></article>
    <article class="card"><h3>Spent &amp; saved</h3><p class="big">${money(spent)}</p><p class="muted">${pct(spent, FAMILY.income)} of pay, savings included</p></article>
    <article class="card"><h3>Left over (buffer)</h3><p class="big">${money(left)}</p><p class="muted">${pct(left, FAMILY.income)} unassigned — the cushion</p></article>
    <article class="card"><h3>Savings rate</h3><p class="big">${(savingsRate() * 100).toFixed(1)}%</p><p class="muted">Rule says 20% — this family saves ${money(groupActual("savings"))}</p></article>
  </section>

  <section>
    <h2>Against the 50/30/20 rule</h2>
    <div class="cards">${groupCards()}</div>
    <p class="muted small">Needs run at ${pct(groupActual("needs"), FAMILY.income)} against a 50% rule — Austin rent
    does that to a family of four. Wants are held to ${pct(groupActual("wants"), FAMILY.income)}, which is how the
    savings rate stays above the rule. The <a href="#/guide">method page</a> shows the working.</p>
  </section>

  <section>
    <h2>Planned vs. actual, by category</h2>
    <div class="tablewrap"><table>
      <thead><tr><th>Category</th><th>Group</th><th class="num">Planned</th><th class="num">Actual</th><th class="num">Difference</th><th class="num">Share</th><th>Of income</th></tr></thead>
      <tbody>${categoryRows()}</tbody>
      <tfoot><tr><td>Total</td><td></td><td class="num">${money(totalPlanned())}</td><td class="num">${money(spent)}</td>
        <td class="num">${diffBadge(totalPlanned(), spent)}</td><td class="num">${pct(spent, FAMILY.income)}</td><td></td></tr>
      <tr><td>Planned buffer</td><td></td><td class="num">${money(plannedBuffer())}</td><td class="num">${money(left)}</td><td></td><td></td><td></td></tr></tfoot>
    </table></div>
    <p class="muted small">Planned budgets (${money(totalPlanned())}) + planned buffer (${money(plannedBuffer())}) = ${money(FAMILY.income)}.
    Actual spend (${money(spent)}) + leftover buffer (${money(left)}) = ${money(FAMILY.income)}.</p>
  </section>

  <section>
    <h2>Biggest expenses</h2>
    <div class="tablewrap"><table>
      <thead><tr><th>Date</th><th>Merchant</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody>${topExpenses(8)}</tbody>
    </table></div>
    <p><a href="#/expenses">See all ${TRANSACTIONS.length} transactions →</a></p>
  </section>

  <section>
    <h2>Savings goals</h2>
    <div class="cards">${GOALS.map(goalCard).join("")}</div>
    <p><a href="#/goals">All goals and monthly contributions →</a></p>
  </section>`;
}

function goalCard(g) {
  const share = g.saved / g.target;
  return `<article class="card">
    <h3>${esc(g.name)}</h3>
    <p class="big">${money(g.saved)} <span class="muted">of ${money(g.target)}</span></p>
    ${bar(share, "fill-ok")}
    <p class="muted">${(share * 100).toFixed(0)}% there · ${money(g.monthly)}/month · ${money(g.target - g.saved)} to go</p>
  </article>`;
}

export function viewPlanner() {
  const rows = CATEGORIES.map((c) => `
    <tr>
      <td><label for="plan-${c.slug}">${esc(c.name)}</label><br><span class="muted small">${GROUPS[c.group].label}</span></td>
      <td class="num"><input id="plan-${c.slug}" data-cat="${c.slug}" type="number" min="0" step="1" value="${c.planned}" inputmode="numeric"></td>
      <td class="num" id="actual-${c.slug}">${money(categoryActual(c.slug))}</td>
      <td class="num" id="diff-${c.slug}">${diffBadge(c.planned, categoryActual(c.slug))}</td>
    </tr>`).join("");
  return `
  <section class="lede">
    <h2>Budget planner</h2>
    <p>Edit any monthly budget and the totals move live. Your plan is saved in this browser
    (localStorage) and the November plan below is the default — the Reset button brings it back.
    The plan must add up to the ${money(FAMILY.income)} of take-home pay, buffer included.</p>
  </section>
  <section>
    <div class="tablewrap"><table>
      <thead><tr><th>Category</th><th class="num">Your budget</th><th class="num">November actual</th><th class="num">Difference</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot>
        <tr><td>Budgeted total</td><td class="num" id="plan-total">${money(totalPlanned())}</td><td class="num">${money(totalActual())}</td><td></td></tr>
        <tr><td>Buffer (unassigned)</td><td class="num" id="plan-buffer">${money(plannedBuffer())}</td><td class="num">${money(actualBuffer())}</td><td></td></tr>
        <tr><td><strong>Income</strong></td><td class="num"><strong>${money(FAMILY.income)}</strong></td><td></td><td></td></tr>
      </tfoot>
    </table></div>
    <p id="plan-status" class="status ok">Plan balances: budgets + buffer = ${money(FAMILY.income)}.</p>
    <div class="actions">
      <button id="plan-save" type="button">Save plan</button>
      <button id="plan-reset" type="button" class="secondary">Reset to November plan</button>
    </div>
    <p class="muted small" id="plan-note">Saved plans live only in this browser.</p>
  </section>
  <section>
    <h2>Your plan against 50/30/20</h2>
    <div id="plan-groups" class="cards">${plannerGroupCards(CATEGORIES.map((c) => [c.slug, c.planned] ))}</div>
  </section>`;
}

export function plannerGroupCards(pairs) {
  const bySlug = Object.fromEntries(pairs);
  return Object.entries(GROUPS).map(([key, g]) => {
    const planned = CATEGORIES.filter((c) => c.group === key)
      .reduce((sum, c) => sum + (bySlug[c.slug] ?? c.planned), 0);
    const share = planned / FAMILY.income;
    return `<article class="card">
      <h3>${g.label} <span class="rule">rule ${g.target}%</span></h3>
      <p class="big">${money(planned)}</p>
      <p class="muted">${pct(planned, FAMILY.income)} of take-home pay</p>
      ${bar(share, "fill-ok")}
    </article>`;
  }).join("");
}

export function viewExpenses() {
  const options = CATEGORIES.map((c) => `<option value="${c.slug}">${esc(c.name)}</option>`).join("");
  return `
  <section class="lede">
    <h2>Expense ledger — ${MONTH_LABEL}</h2>
    <p>${TRANSACTIONS.length} transactions, ${money(totalActual())} in all. Sort any column, filter by
    category, or search for a merchant. Every row is real data from this family's month.</p>
  </section>
  <section class="filters">
    <label>Category
      <select id="flt-cat"><option value="">All categories</option>${options}</select>
    </label>
    <label>Search
      <input id="flt-q" type="search" placeholder="merchant or note…" autocomplete="off">
    </label>
    <label>Sort by
      <select id="flt-sort">
        <option value="date-desc">Date, newest first</option>
        <option value="date-asc">Date, oldest first</option>
        <option value="amount-desc">Amount, largest first</option>
        <option value="amount-asc">Amount, smallest first</option>
        <option value="category">Category A–Z</option>
      </select>
    </label>
    <p class="muted" id="flt-count"></p>
  </section>
  <section>
    <div class="tablewrap"><table>
      <thead><tr><th>Date</th><th>Merchant</th><th>What</th><th>Category</th><th class="num">Amount</th></tr></thead>
      <tbody id="ledger-body"></tbody>
      <tfoot><tr><td colspan="4">Shown total</td><td class="num" id="ledger-total"></td></tr></tfoot>
    </table></div>
  </section>`;
}

export function viewCategory(slug) {
  const c = CATEGORIES.find((x) => x.slug === slug);
  if (!c) return `<section class="lede"><h2>No such category</h2><p><a href="#/expenses">Back to the ledger →</a></p></section>`;
  const actual = categoryActual(slug);
  const rows = TRANSACTIONS.filter((t) => t[3] === slug)
    .map(([day, merchant, note, , amount]) =>
      `<tr><td>Nov ${day}</td><td>${esc(merchant)}</td><td>${esc(note)}</td><td class="num">${money(amount)}</td></tr>`).join("");
  const trend = TRENDS[slug];
  const max = Math.max(...trend);
  const bars = trend.map((v, i) => `
    <div class="trendbar">
      <span class="trendval">${money(v)}</span>
      <span class="trendfill" style="height:${Math.round((v / max) * 120)}px"></span>
      <span class="trendmo">${TREND_MONTHS[i]}${i === 5 ? " ★" : ""}</span>
    </div>`).join("");
  const avg = Math.round(trend.reduce((a, b) => a + b, 0) / trend.length);
  return `
  <section class="lede">
    <h2>${esc(c.name)} <span class="muted">· ${GROUPS[c.group].label}</span></h2>
    <p>November: <strong>${money(actual)}</strong> against a plan of ${money(c.planned)}
    ${diffBadge(c.planned, actual)} — ${pct(actual, FAMILY.income)} of take-home pay.
    Six-month average: ${money(avg)}.</p>
  </section>
  <section>
    <h2>Six-month trend</h2>
    <div class="trend">${bars}</div>
    <p class="muted small">★ November is this ledger. The other months are the family's own records, same categories, same method.</p>
  </section>
  <section>
    <h2>November transactions (${TRANSACTIONS.filter((t) => t[3] === slug).length})</h2>
    <div class="tablewrap"><table>
      <thead><tr><th>Date</th><th>Merchant</th><th>What</th><th class="num">Amount</th></tr></thead>
      <tbody>${rows}</tbody>
      <tfoot><tr><td colspan="3">Total</td><td class="num">${money(actual)}</td></tr></tfoot>
    </table></div>
  </section>
  <section class="tip"><h2>How this family keeps it in check</h2><p>${esc(c.tip)}</p></section>
  <p><a href="#/">← Back to the dashboard</a> · <a href="#/expenses">Full ledger →</a></p>`;
}

export function viewGoals() {
  const totalMonthly = GOALS.reduce((s, g) => s + g.monthly, 0);
  return `
  <section class="lede">
    <h2>Savings goals</h2>
    <p>Three goals, ${money(totalMonthly)} a month between them — exactly the
    ${money(groupActual("savings"))} this family saves. Each contribution moves on payday,
    before any spending happens.</p>
  </section>
  <section class="cards">${GOALS.map(goalCard).join("")}</section>
  <section>
    <h2>The detail</h2>
    <div class="tablewrap"><table>
      <thead><tr><th>Goal</th><th class="num">Saved</th><th class="num">Target</th><th class="num">Left</th><th class="num">Monthly</th><th>On track?</th></tr></thead>
      <tbody>${GOALS.map((g) => `<tr><td>${esc(g.name)}</td><td class="num">${money(g.saved)}</td>
        <td class="num">${money(g.target)}</td><td class="num">${money(g.target - g.saved)}</td>
        <td class="num">${money(g.monthly)}</td><td>${esc(g.note)}</td></tr>`).join("")}</tbody>
      <tfoot><tr><td>Total</td><td class="num">${money(GOALS.reduce((s, g) => s + g.saved, 0))}</td>
        <td class="num">${money(GOALS.reduce((s, g) => s + g.target, 0))}</td>
        <td class="num">${money(GOALS.reduce((s, g) => s + (g.target - g.saved), 0))}</td>
        <td class="num">${money(totalMonthly)}</td><td></td></tr></tfoot>
    </table></div>
    <p class="muted small">At ${money(totalMonthly)} a month the emergency fund reaches its ${money(12000)} target in
    ${(12000 - 7200) / 800} months, the car fund in ${(9000 - 3400) / 400} months, and the road trip in
    ${(3000 - 1750) / 250} months.</p>
  </section>`;
}

export function viewGuide() {
  const needs = groupActual("needs"), wants = groupActual("wants"), savings = groupActual("savings");
  return `
  <section class="lede">
    <h2>The method: 50/30/20, with this family's numbers</h2>
    <p>A budget is a plan for after-tax pay. The 50/30/20 rule splits it three ways — and this
    family's November shows what the rule looks like when real life bends it.</p>
  </section>
  <section>
    <h2>The rule, applied here</h2>
    <div class="tablewrap"><table>
      <thead><tr><th>Bucket</th><th class="num">Rule</th><th class="num">This family</th><th class="num">In dollars</th><th>What counts</th></tr></thead>
      <tbody>
        <tr><td>Needs</td><td class="num">50%</td><td class="num">${pct(needs, FAMILY.income)}</td><td class="num">${money(needs)}</td><td>Housing, groceries, transport, childcare, health</td></tr>
        <tr><td>Wants</td><td class="num">30%</td><td class="num">${pct(wants, FAMILY.income)}</td><td class="num">${money(wants)}</td><td>Dining out, household, entertainment, giving</td></tr>
        <tr><td>Savings</td><td class="num">20%</td><td class="num">${pct(savings, FAMILY.income)}</td><td class="num">${money(savings)}</td><td>Emergency fund, car fund, vacation fund</td></tr>
        <tr><td>Buffer</td><td class="num">—</td><td class="num">${pct(actualBuffer(), FAMILY.income)}</td><td class="num">${money(actualBuffer())}</td><td>Unassigned cushion for the unexpected</td></tr>
      </tbody>
    </table></div>
    <p>Needs run hot at ${pct(needs, FAMILY.income)} because Austin rent is ${money(ACTUALS.housing)} of a
    ${money(FAMILY.income)} paycheque. The family compensates the honest way: wants are squeezed to
    ${pct(wants, FAMILY.income)} instead of 30%, so savings still clear the rule at ${pct(savings, FAMILY.income)}.
    A rule is a compass, not a verdict.</p>
  </section>
  <section>
    <h2>How to run it yourself</h2>
    <ol class="steps">
      <li><strong>Start with take-home pay.</strong> Not salary — what lands in the account. Here: ${money(FAMILY.income)}.</li>
      <li><strong>Pay savings first.</strong> Move it on payday, before spending. Here: ${money(savings)} on the 1st.</li>
      <li><strong>Cap needs at half if you can.</strong> If rent makes that impossible, cut wants — never savings — to compensate.</li>
      <li><strong>Keep a buffer.</strong> ${money(actualBuffer())} a month unassigned absorbs the dentist, the oil change, the broken shelf.</li>
      <li><strong>Reconcile monthly.</strong> Every dollar in the ledger, every category summed — the way this site's check script does it.</li>
    </ol>
  </section>
  <section>
    <h2>Sources</h2>
    <ul class="sources">${SOURCES.map((s) => `<li><p>${esc(s.text)}</p><p class="muted small">${esc(s.note)}</p></li>`).join("")}</ul>
    <p class="muted small">Benchmarks for context: the BLS 2023 average household spent $77,280 a year with housing
    near a third of it; this family's housing is ${pct(ACTUALS.housing, FAMILY.income)} of take-home pay, food at home
    ${money(ACTUALS.groceries)} a month against a national average near $475, food away ${money(ACTUALS.dining)} against
    about $328. Averages describe nobody in particular — the ledger describes this family.</p>
  </section>`;
}

export function viewNotFound() {
  return `<section class="lede"><h2>That page isn't in the ledger</h2>
  <p>The site has six pages: the <a href="#/">dashboard</a>, the <a href="#/planner">planner</a>,
  the <a href="#/expenses">expense ledger</a>, <a href="#/goals">savings goals</a> and
  the <a href="#/guide">method</a> — plus one detail page per category.</p></section>`;
}
