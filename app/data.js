// Hearth & Ledger — the Alvarez family's November 2026 budget, Austin TX.
// Every figure on the site comes from this file. The ledger below is the
// single source of truth: category totals are the sums of these rows, and
// tools/check-data.mjs proves it on every run.

export const FAMILY = {
  name: "The Alvarez Family",
  place: "Austin, Texas",
  household: "2 adults + 2 kids (ages 8 and 5)",
  month: "November 2026",
  income: 6540,
  incomeNote: "Take-home pay, two salaries, after tax and payroll deductions",
};

export const GROUPS = {
  needs: { label: "Needs", target: 50 },
  wants: { label: "Wants", target: 30 },
  savings: { label: "Savings", target: 20 },
};

// planned: the November plan. actual: what the ledger sums to.
// Planned budgets total $5,950; the planned buffer of $590 brings the plan
// to the full $6,540 of income.
export const CATEGORIES = [
  { slug: "housing", name: "Housing", group: "needs", planned: 2090, icon: "⌂",
    tip: "Rent is fixed, so the lever here is utilities: the November electric bill came in two halves because the meter was read twice." },
  { slug: "groceries", name: "Groceries", group: "needs", planned: 600, icon: "◍",
    tip: "Four weekly shops plus top-ups. The Thanksgiving shop pushed this $12 over plan — the one overage that is easy to forgive." },
  { slug: "transport", name: "Transport", group: "needs", planned: 380, icon: "➔",
    tip: "Insurance is the big fixed slice. Gas came in $6 over plan; the oil change was $26, cheaper than the $40 set aside." },
  { slug: "childcare", name: "Childcare", group: "needs", planned: 540, icon: "✿",
    tip: "After-school care is a flat monthly rate. Two evenings with Maria the sitter are the only variable part." },
  { slug: "health", name: "Health", group: "needs", planned: 200, icon: "+",
    tip: "A dental cleaning and a vision exam landed in the same month. The gym is the family's one steady health cost." },
  { slug: "dining", name: "Dining out", group: "wants", planned: 160, icon: "♨",
    tip: "Four meals out, none over $45. Cooking at home six nights a week is what keeps this line small." },
  { slug: "household", name: "Household", group: "wants", planned: 300, icon: "▤",
    tip: "The bookshelf was the month's one splurge here. Air filters and towels are the unglamorous bulk of it." },
  { slug: "entertainment", name: "Entertainment", group: "wants", planned: 100, icon: "♪",
    tip: "One movie night, one streaming bundle, books for the kids. The cheapest month of fun in half a year." },
  { slug: "giving", name: "Giving", group: "wants", planned: 130, icon: "♥",
    tip: "Church giving plus a food-bank donation. Giving is budgeted first, not from whatever is left over." },
  { slug: "savings", name: "Savings", group: "savings", planned: 1450, icon: "⬢",
    tip: "Moved on payday, before any spending: $800 to the emergency fund, $400 to the car fund, $250 to vacation." },
];

// June – November 2026 actuals per category. November is this ledger.
export const TREND_MONTHS = ["Jun", "Jul", "Aug", "Sep", "Oct", "Nov"];
export const TRENDS = {
  housing: [2065, 2112, 2088, 2074, 2101, 2090],
  groceries: [588, 634, 601, 659, 590, 612],
  transport: [402, 371, 395, 388, 361, 386],
  childcare: [520, 540, 615, 540, 540, 540],
  health: [186, 240, 198, 225, 179, 214],
  dining: [172, 139, 161, 154, 143, 148],
  household: [244, 318, 271, 289, 332, 296],
  entertainment: [88, 104, 92, 110, 84, 96],
  giving: [120, 120, 120, 120, 120, 120],
  savings: [1450, 1450, 1450, 1450, 1450, 1450],
};

// The November ledger: 49 rows. Each row: [day, merchant, note, category, amount].
// The rows of a category sum exactly to that category's actual spend.
export const TRANSACTIONS = [
  [1, "Maple Grove Apartments", "Rent — November", "housing", 1850],
  [3, "Spectrum", "Internet", "housing", 58],
  [12, "Austin Energy", "Electric — first half", "housing", 72],
  [15, "Austin Water", "Water & sewer", "housing", 64],
  [26, "Austin Energy", "Electric — second half", "housing", 46],

  [2, "H-E-B", "Weekly shop", "groceries", 96],
  [6, "H-E-B", "Midweek top-up", "groceries", 46],
  [9, "H-E-B", "Weekly shop", "groceries", 74],
  [13, "H-E-B", "Midweek top-up", "groceries", 44],
  [16, "Trader Joe's", "Weekly shop", "groceries", 87],
  [20, "H-E-B", "Weekly shop", "groceries", 94],
  [23, "Costco", "Bulk pantry run", "groceries", 75],
  [27, "H-E-B", "Thanksgiving groceries", "groceries", 96],

  [4, "Shell", "Gas", "transport", 31],
  [7, "City of Austin", "Downtown parking", "transport", 38],
  [8, "Chevron", "Gas", "transport", 21],
  [10, "GEICO", "Car insurance — monthly", "transport", 145],
  [14, "H-E-B Fuel", "Gas", "transport", 48],
  [18, "TxTag", "Tolls", "transport", 22],
  [21, "Shell", "Gas", "transport", 55],
  [25, "Jiffy Lube", "Oil change", "transport", 26],

  [1, "Bright Horizons", "After-school care", "childcare", 320],
  [11, "Target", "Preschool supplies", "childcare", 85],
  [15, "Sitter — Maria", "Evening babysitting", "childcare", 75],
  [22, "Sitter — Maria", "Evening babysitting", "childcare", 60],

  [5, "CVS Pharmacy", "Prescriptions", "health", 46],
  [12, "Austin Dental", "Cleaning copay", "health", 50],
  [19, "Target Optical", "Vision exam copay", "health", 35],
  [21, "YMCA Austin", "Family gym membership", "health", 38],
  [24, "H-E-B Pharmacy", "Vitamins", "health", 45],

  [7, "Torchy's Tacos", "Family dinner out", "dining", 34],
  [14, "Chipotle", "Lunch", "dining", 28],
  [21, "Domino's", "Pizza night", "dining", 41],
  [28, "Whataburger", "Late dinner", "dining", 45],

  [3, "Target", "Cleaning supplies", "household", 52],
  [8, "Amazon", "Light bulbs & batteries", "household", 36],
  [12, "Home Depot", "Air filters", "household", 74],
  [19, "Target", "Towels & laundry", "household", 59],
  [26, "IKEA", "Bookshelf for the kids' room", "household", 75],

  [2, "Streaming bundle", "Netflix + Disney+", "entertainment", 24],
  [13, "Alamo Drafthouse", "Movie night", "entertainment", 38],
  [17, "BookPeople", "Kids' books", "entertainment", 22],
  [23, "App Store", "Kids' learning app", "entertainment", 12],

  [1, "Austin Church", "Weekly giving", "giving", 50],
  [15, "Austin Church", "Weekly giving", "giving", 30],
  [20, "Central Texas Food Bank", "Donation", "giving", 40],

  [1, "Ally Bank", "Emergency fund transfer", "savings", 800],
  [1, "Ally Bank", "New car fund transfer", "savings", 400],
  [1, "Ally Bank", "Vacation fund transfer", "savings", 250],
];

// Savings goals. The three monthly contributions sum to the $1,450 saved.
export const GOALS = [
  { name: "Emergency fund", target: 12000, saved: 7200, monthly: 800,
    note: "Six months of essentials. $800 a month, moved on payday." },
  { name: "New family car", target: 9000, saved: 3400, monthly: 400,
    note: "The minivan is at 148,000 miles. $400 a month until the trade-in." },
  { name: "Summer road trip", target: 3000, saved: 1750, monthly: 250,
    note: "Two weeks to Big Bend next June. $250 a month, on track." },
];

// The method page's sources.
export const SOURCES = [
  { text: "The 50/30/20 rule — Elizabeth Warren & Amelia Warren Tyagi, “All Your Worth: The Ultimate Lifetime Money Plan” (2005).",
    note: "50% needs, 30% wants, 20% savings, as shares of after-tax income." },
  { text: "U.S. Bureau of Labor Statistics, Consumer Expenditure Survey 2023.",
    note: "Average household spent $77,280 a year; housing about 33% of spending; food at home about $475 a month; food away from home about $328 a month." },
  { text: "The Alvarez numbers are this family's own November ledger — every dollar above is a row in the expenses table.",
    note: "No averages, no placeholders: the site's figures are its own data." },
];

// Declared November actuals per category. The check script proves the
// ledger sums to exactly these numbers — they are the blueprint's figures.
export const ACTUALS = {
  housing: 2090, groceries: 612, transport: 386, childcare: 540, health: 214,
  dining: 148, household: 296, entertainment: 96, giving: 120, savings: 1450,
};

export const PLANNED_BUFFER = 590;

// Derived totals, computed here so every view agrees with the ledger.
export function categoryActual(slug) {
  return TRANSACTIONS.filter((t) => t[3] === slug)
    .reduce((sum, t) => sum + t[4], 0);
}

export function groupActual(group) {
  return CATEGORIES.filter((c) => c.group === group)
    .reduce((sum, c) => sum + categoryActual(c.slug), 0);
}

export function totalActual() {
  return TRANSACTIONS.reduce((sum, t) => sum + t[4], 0);
}

export function totalPlanned() {
  return CATEGORIES.reduce((sum, c) => sum + c.planned, 0);
}

export function plannedBuffer() {
  return FAMILY.income - totalPlanned();
}

export function actualBuffer() {
  return FAMILY.income - totalActual();
}

export function savingsRate() {
  return groupActual("savings") / FAMILY.income;
}

export const MONTH_LABEL = "November 2026";
