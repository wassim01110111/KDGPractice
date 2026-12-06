# Company 1

## Table of contents

- [Company 1](#company-1)
  - [Table of contents](#table-of-contents)
  - [1. Core concepts](#1-core-concepts)
    - [Debit / credit](#debit--credit)
    - [Principles](#principles)
    - [Types of purchases](#types-of-purchases)
  - [2. Balance sheet](#2-balance-sheet)
  - [3. Income statement](#3-income-statement)
    - [Personnel (Belgium)](#personnel-belgium)
  - [4. How the two statements connect](#4-how-the-two-statements-connect)
  - [5. ALL FORMULAS](#5-all-formulas)
  - [6. Interpreting ratios](#6-interpreting-ratios)
  - [7. Traps](#7-traps)

## 1. Core concepts

- **Transaction** = economic event with financial impact, recorded in the accounts. Always affects **≥ 2 accounts**. Doesn't need immediate payment.
- **Balance sheet** = snapshot at a date. **Income statement** = film over a period.
- **Accounting flow:** transaction → journal (chronological) → general ledger (per account, T-accounts) → trial balance & balance list → adjusting entries → tax & appropriation of result → financial statements → filing (NBB).
- **Two checks:** Σ Debit = Σ Credit · Assets = Liabilities + Equity. Both can hold and the books can still be wrong (wrong account, wrong classification, forgotten transaction, wrong period).
- **Annual accounts:** balance sheet, income statement, notes, social balance sheet, cash flow statement.
- **Notes:** valuation rules, breakdown of items, depreciation & provisions, debts, related parties, events after year-end. BE GAAP = fixed format, simple, national; IFRS = flexible, very detailed, listed groups.
- **Single-entry** only for small sole proprietorships (turnover < €500K); everyone else double-entry.
- **Financial accounting:** mandatory, external, past-oriented. **Management accounting:** optional, internal, future-oriented.
- **Stakeholders:** internal (management, employees); external (banks, investors, government, suppliers).

### Debit / credit

| Account   | Increase   | Decrease |
| --------- | ---------- | -------- |
| Asset     | **Debit**  | Credit   |
| Expense   | **Debit**  | Credit   |
| Liability | **Credit** | Debit    |
| Equity    | **Credit** | Debit    |
| Revenue   | **Credit** | Debit    |

Debit = left, credit = right (not "good/bad"). Opening balance: assets on debit side, liabilities/equity on credit side.

### Principles

- **Prudence:** don't overstate; lower value when in doubt (damaged stock, bad debts).
- **Matching:** put costs/revenue in the period they belong to (December electricity billed in January, depreciation).
- **Realisation:** revenue/expense counts when earned/incurred, not when paid.

### Types of purchases

| Type                                                    | Treatment                                                                     |
| ------------------------------------------------------- | ----------------------------------------------------------------------------- |
| Merchandise / raw materials (to resell)                 | Expense                                                                       |
| Services & misc. goods (rent, energy, advertising)      | Expense                                                                       |
| Investment asset (life > 1 year: laptop, server, truck) | **Balance sheet**, then depreciated. CAPEX = investment, OPEX = running costs |

The same item can differ: laptop bought to **resell** = merchandise; laptop for **own use** = investment.

---

## 2. Balance sheet

**Left (assets) = use of funds. Right (liabilities + equity) = source of funds.**
Assets ordered by **increasing liquidity** (cash last). Liabilities + equity ordered by **increasing maturity** (equity first, short-term debt last).

| ASSETS                                                                                             | LIABILITIES + EQUITY                                                                                                                       |
| -------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| **Non-current:** intangible (software licence, patent), PPE (building, server, laptops, furniture) | **Equity:** contributions, retained earnings/loss                                                                                          |
| **Current:** inventories, trade receivables, bank/cash                                             | **Liabilities:** non-current (> 1 yr, e.g. 5-yr bank loan); current (< 1 yr: trade payables, short-term loan, VAT/social security payable) |

**3 sources of financing:** shareholder contributions, loans, retained earnings.

**Classify quickly:**

- Customers owe us → trade receivable (asset). We owe suppliers → trade payable (liability).
- Founders' money → equity. Bank loan → liability.
- Multi-year software licence → intangible asset (not PPE).
- Due within 1 year = current; later = non-current.

**Transaction effects**

| Pattern                         | Example                                       | Total     |
| ------------------------------- | --------------------------------------------- | --------- |
| Asset ↑ / asset ↓               | Buy laptop with cash; customer pays invoice   | unchanged |
| Asset ↑ / liability or equity ↑ | Loan received, capital paid in, buy on credit | ↑         |
| Asset ↓ / liability ↓           | Pay supplier, repay loan                      | ↓         |

---

## 3. Income statement

```
Operating revenue
− Goods for resale (COGS)
= Gross profit margin
− Overhead / OPEX (personnel, rent, energy, marketing …)
= EBITDA
− Depreciation
= EBIT (= operating result)
± Financial result (interest received − interest paid)
= Profit before tax (EBT)
− Corporate income tax
= Net profit
```

- **Profit** = revenue > expenses → equity ↑. **Loss** → equity ↓.
- **Revenue/expenses ≠ cash in/out.** Customer pays an old invoice = cash in, no revenue. Loan or capital received = cash in, no revenue. Buying a laptop or repaying a loan = cash out, no expense.
- **Operating** = core activity (sales, purchases, wages, rent, depreciation). **Financial** = result of how it's financed (interest paid/received).
- Compare companies on **operating result/EBIT** (financing differences are excluded).
- **Depreciation** = spread an asset's cost over its life. It's an expense but **not a cash outflow**. Not the same as a loan repayment (repayment: bank ↓ + liability ↓, no expense; only the interest is an expense).
- **Tax** is calculated on **taxable profit**, not accounting profit. Disallowed expenses (fines, private costs) are added back.
- **Appropriation of profit:** keep (equity stays ↑), pay dividends (equity ↓), reinvest, repay debt (liabilities ↓) or a mix.

### Personnel (Belgium)

- Employee RSZ = 13.07% of gross → taxable income → withholding tax → **net**.
- Employer RSZ = 25% of gross → **employer cost = gross × 1.25**.
- **FTE** = full-time + part-timers × fraction (6 + 3×0.8 + 2×0.5 = 9.4).

---

## 4. How the two statements connect

- During the year revenue and expenses sit on income-statement accounts, so the balance sheet is **temporarily out of balance by exactly the profit/loss**. At closing the result goes to **equity (retained earnings)** and it balances.
- **Balance sheet only:** loan, capital, collecting a receivable, paying a supplier, buying an asset, repaying a loan.
- **Both statements:** revenue, any expense, depreciation, interest, tax.
- Every revenue/expense has a balance-sheet counterpart (bank, receivable, payable or asset reduction).
- **Depreciation:** laptop purchase = balance sheet only; each year expense ↑, laptop value ↓, no cash.
- **Tax:** cost this year (result ↓) but unpaid → **tax payable** (liability).

| Event                  | Income statement    | Balance sheet         |
| ---------------------- | ------------------- | --------------------- |
| Consulting on credit   | Revenue ↑           | Receivables ↑         |
| Customer pays          | –                   | Bank ↑, receivables ↓ |
| Hosting paid           | Expense ↑           | Bank ↓                |
| Energy bill, pay later | Expense ↑           | Payables ↑            |
| Interest paid          | Financial expense ↑ | Bank ↓                |
| Loan received          | –                   | Bank ↑, loan ↑        |
| Buy laptop (cash)      | –                   | Laptop ↑, bank ↓      |
| Depreciation           | Expense ↑           | Laptop value ↓        |

---

## 5. ALL FORMULAS

**Basics**

```
Assets = Liabilities + Equity
Σ Debit = Σ Credit
Account balance = |Σ Debit − Σ Credit|   (more debit → debit balance, more credit → credit balance)
Revenue = Price × Quantity
Preliminary result (trial balance) = revenue accounts − expense accounts
Closing equity = opening equity + contributions + profit − loss − dividends
```

<small>`Σ = Sum of. E.g. Σ Debit = Sum of all debits.`</small>

**Income statement**

```
Result = Revenue − Expenses
Operating result (EBIT) = Operating revenue − Operating expenses (incl. depreciation)
EBITDA = EBIT + Depreciation
EBT = EBIT ± Financial result
Net profit = EBT − Tax
NOPAT = EBIT − Tax
```

**Depreciation (straight-line)**

```
Annual depreciation = Purchase cost ÷ Useful life
Carrying amount = Purchase cost − (years × annual depreciation)
```

**Tax**

```
Taxable profit = Profit before tax + Disallowed expenses − Non-taxable components
Tax = Taxable profit × tax rate (25%)
```

**Personnel**

```
Taxable income = Gross − (13.07% × Gross)
Net = Taxable income − Withholding tax
Employer RSZ = 25% × Gross
Employer cost = Gross + Employer RSZ = Gross × 1.25
Gross from net = Net ÷ [(1 − 0.1307) × (1 − withholding rate)]
FTE = Σ (employees × work fraction)
```

**Adjusted result at year-end** = preliminary result − depreciation − write-offs/bad debts − unrecorded costs + unrecorded revenue.

**Horizontal analysis (evolution)**

```
Absolute change = Value year x − Value base year
Index = (Value year x ÷ Value base year) × 100      (base = 100)
Relative change = Index − 100  (in %)
```

**Vertical analysis (structure)**

```
Income statement: item ÷ revenue × 100
Balance sheet:    item ÷ balance sheet total × 100
```

**Liquidity** (short-term liabilities = payables + short-term loans + VAT/social security payable)

```
Current ratio = Current assets ÷ Short-term liabilities
Quick ratio   = (Current assets − Inventories) ÷ Short-term liabilities
Cash ratio    = Cash & bank ÷ Short-term liabilities
Net working capital = Current assets − Short-term debt
```

**Solvency**

```
Solvency degree = (Equity ÷ Total assets) × 100
Debt ratio      = (Total liabilities ÷ Total assets) × 100
Net financial debt = Financial debt (short + long term) − Cash
Gearing         = (Net financial debt ÷ Equity) × 100
```

**Profitability**

```
ROE = Net profit ÷ Equity
ROA = Net profit ÷ Total assets
EBIT margin = EBIT ÷ Revenue
Net profit margin = Net profit ÷ Revenue
EBITDA margin = EBITDA ÷ Revenue
```

**Sector comparison:** compare your ratio with sector Q1 (25%), Q2 (median), Q3 (75%).

---

## 6. Interpreting ratios

| Ratio                | Reading                                                                                                                             |
| -------------------- | ----------------------------------------------------------------------------------------------------------------------------------- |
| Current ratio        | > 1 usually good; higher = stronger liquidity. Consulting firms have no inventory, so quick = current. Cash ratio is the strictest. |
| Solvency degree      | > 30% usually healthy; high = less dependent on debt (possibly under-leveraged).                                                    |
| Gearing / debt ratio | Low = low dependence on debt.                                                                                                       |
| ROE / ROA / margins  | Higher = more profit per € of equity / assets / revenue.                                                                            |
| vs sector            | Below Q1 weak, around Q2 average, above Q3 strong. Say why it is better/worse and whether it's a risk.                              |

**Horizontal analysis:** index 131 = +31%. Costs with a higher index than revenue are growing faster than revenue (margin pressure).

**Vertical analysis:** lets you compare years and companies of different sizes; shows cost, asset and financing structure.
Ratios only mean something with a **benchmark or trend** and the same definitions.

---

## 7. Traps

1. Debit ≠ increase for everything: only for assets and expenses.
2. Receivable = asset; payable = liability.
3. Loan or customer payment is **not** revenue; laptop is **not** an expense (depreciation is).
4. Interest is **financial**, not operating.
5. Depreciation is an expense but no cash.
6. "Balanced" ≠ correct (check classification).
7. Index 131 means +31%, not 131%.
8. Right denominator: revenue (income statement), balance sheet total (balance sheet).
9. Quick ratio excludes inventory. Gearing uses **net** debt. Debt ratio = liabilities ÷ **total assets**.
10. Tax is on taxable profit.
11. Don't forget adjustments (depreciation, bad debts, December costs/revenue).
12. Repaying debt or paying dividends: profit is already in equity; repaying debt doesn't reduce equity, dividends do.
