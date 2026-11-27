// Hearth & Ledger — router and page wiring. Hash routes, no build step:
//   #/            dashboard
//   #/planner    budget planner (live totals, saved to localStorage)
//   #/expenses   the full ledger (sort, filter, search)
//   #/category/<slug>  one category's detail page
//   #/goals      savings goals
//   #/guide      the 50/30/20 method

import {
  FAMILY, CATEGORIES, TRANSACTIONS, PLANNED_BUFFER,
  categoryActual, totalActual, totalPlanned, plannedBuffer,
} from "./data.js";
import {
  money, viewDashboard, viewPlanner, viewExpenses, viewCategory,
  viewGoals, viewGuide, viewNotFound, plannerGroupCards,
} from "./views.js";

const app = document.getElementById("app");
const PLAN_KEY = "hearth-ledger-plan-v1";

const ROUTES = [
  { re: /^#\/$/, render: viewDashboard },
  { re: /^#\/planner$/, render: viewPlanner, wire: wirePlanner },
  { re: /^#\/expenses$/, render: viewExpenses, wire: wireExpenses },
  { re: /^#\/category\/([a-z-]+)$/, render: (m) => viewCategory(m[1]) },
  { re: /^#\/goals$/, render: viewGoals },
  { re: /^#\/guide$/, render: viewGuide },
];

function route() {
  const hash = location.hash || "#/";
  for (const r of ROUTES) {
    const m = hash.match(r.re);
    if (m) {
      app.innerHTML = r.render(m);
      document.querySelectorAll("nav a").forEach((a) => {
        const base = a.getAttribute("href").split("/")[1] || "";
        const here = hash.split("/")[1] || "";
        a.classList.toggle("active", base === here || (base === "" && here === ""));
        a.setAttribute("aria-current", a.classList.contains("active") ? "page" : "false");
      });
      if (r.wire) r.wire();
      window.scrollTo(0, 0);
      return;
    }
  }
  app.innerHTML = viewNotFound();
  window.scrollTo(0, 0);
}

// ---- planner ---------------------------------------------------------------

function readSavedPlan() {
  try {
    const raw = localStorage.getItem(PLAN_KEY);
    if (!raw) return null;
    const parsed = JSON.parse(raw);
    if (!parsed || typeof parsed !== "object") return null;
    return CATEGORIES.map((c) => [c.slug, Number(parsed[c.slug]) || 0]);
  } catch {
    return null;
  }
}

function currentPlan() {
  return CATEGORIES.map((c) => {
    const input = document.getElementById("plan-" + c.slug);
    const v = input ? Number(input.value) : c.planned;
    return [c.slug, Number.isFinite(v) && v >= 0 ? Math.round(v) : 0];
  });
}

function refreshPlannerTotals() {
  const plan = currentPlan();
  const bySlug = Object.fromEntries(plan);
  const total = plan.reduce((s, [, v]) => s + v, 0);
  const buffer = FAMILY.income - total;
  document.getElementById("plan-total").textContent = money(total);
  document.getElementById("plan-buffer").textContent = money(buffer);
  const status = document.getElementById("plan-status");
  if (buffer < 0) {
    status.textContent = `Over by ${money(-buffer)}: the plan spends more than the ${money(FAMILY.income)} of take-home pay. Trim a category.`;
    status.className = "status bad";
  } else if (buffer === 0) {
    status.textContent = "Plan balances exactly — no buffer left. Consider leaving a cushion.";
    status.className = "status warn";
  } else {
    status.textContent = `Plan balances: budgets + buffer = ${money(FAMILY.income)}.`;
    status.className = "status ok";
  }
  document.getElementById("plan-groups").innerHTML = plannerGroupCards(plan);
  for (const c of CATEGORIES) {
    const actual = categoryActual(c.slug);
    const planned = bySlug[c.slug];
    const d = actual - planned;
    document.getElementById("diff-" + c.slug).innerHTML =
      `<span class="diff ${d > 0 ? "over" : d < 0 ? "under" : "even"}">` +
      (d > 0 ? `+${money(d)} over` : d < 0 ? `−${money(-d)} under` : "on plan") + "</span>";
  }
}

function wirePlanner() {
  const saved = readSavedPlan();
  if (saved) {
    for (const [slug, value] of saved) {
      const input = document.getElementById("plan-" + slug);
      if (input) input.value = value;
    }
    document.getElementById("plan-note").textContent =
      "Loaded your saved plan from this browser. Reset brings back the November plan.";
  }
  document.querySelectorAll("input[data-cat]").forEach((input) =>
    input.addEventListener("input", refreshPlannerTotals));
  document.getElementById("plan-save").addEventListener("click", () => {
    localStorage.setItem(PLAN_KEY, JSON.stringify(Object.fromEntries(currentPlan())));
    document.getElementById("plan-note").textContent =
      "Saved in this browser at " + new Date().toLocaleTimeString() + ".";
  });
  document.getElementById("plan-reset").addEventListener("click", () => {
    localStorage.removeItem(PLAN_KEY);
    for (const c of CATEGORIES) {
      document.getElementById("plan-" + c.slug).value = c.planned;
    }
    document.getElementById("plan-note").textContent =
      "Reset to the November plan. Your saved plan was cleared.";
    refreshPlannerTotals();
  });
  refreshPlannerTotals();
}

// ---- expenses ledger --------------------------------------------------------

function ledgerRows(list) {
  return list.map(([day, merchant, note, cat, amount]) => {
    const c = CATEGORIES.find((x) => x.slug === cat);
    return `<tr><td>Nov ${day}</td><td>${merchant}</td><td>${note}</td>
      <td><a href="#/category/${cat}">${c.name}</a></td><td class="num">${money(amount)}</td></tr>`;
  }).join("");
}

function wireExpenses() {
  const catSel = document.getElementById("flt-cat");
  const qInput = document.getElementById("flt-q");
  const sortSel = document.getElementById("flt-sort");
  const body = document.getElementById("ledger-body");
  const totalEl = document.getElementById("ledger-total");
  const countEl = document.getElementById("flt-count");

  function render() {
    const cat = catSel.value;
    const q = qInput.value.trim().toLowerCase();
    let list = TRANSACTIONS.filter(([day, merchant, note, c]) =>
      (!cat || c === cat) &&
      (!q || merchant.toLowerCase().includes(q) || note.toLowerCase().includes(q)));
    const sort = sortSel.value;
    const by = {
      "date-desc": (a, b) => b[0] - a[0] || b[4] - a[4],
      "date-asc": (a, b) => a[0] - b[0] || b[4] - a[4],
      "amount-desc": (a, b) => b[4] - a[4],
      "amount-asc": (a, b) => a[4] - b[4],
      "category": (a, b) => a[3].localeCompare(b[3]) || b[4] - a[4],
    }[sort];
    list = [...list].sort(by);
    body.innerHTML = list.length
      ? ledgerRows(list)
      : `<tr><td colspan="5" class="muted">Nothing matches — try a different filter or search.</td></tr>`;
    totalEl.textContent = money(list.reduce((s, t) => s + t[4], 0));
    countEl.textContent = `Showing ${list.length} of ${TRANSACTIONS.length} transactions · ${money(totalActual())} in the full month`;
  }

  catSel.addEventListener("change", render);
  sortSel.addEventListener("change", render);
  qInput.addEventListener("input", render);
  render();
}

window.addEventListener("hashchange", route);
route();
