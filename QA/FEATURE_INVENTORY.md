# FEATURE_INVENTORY — what exists, what to keep / cut / grow

**Lens:** School principal + fee clerk. Auth/roles are out of scope for this inventory.

---

## A. Fees (high detail)

### A1. Fee Structure (`/dashboard/settings/fees-structure`)

| Capability | Status | Notes |
|------------|--------|-------|
| Set rates for whole school | **Present** | Scope “All students” |
| Override rates per class | **Present** | |
| Override rates per student | **Present** | Search student, then amounts |
| Manage fee heads (add/edit/deactivate) | **Present** | Tab “Manage fee heads” |
| Edit monthly tuition here | **Misleading** | Tuition locked / “from class”; real edit is Classes |
| Fine as a monthly rate | **Present in UI, unused in generate** | Fines applied via late-fine on Dues |
| Previous balance as a rate | **Shown as auto** | Not written onto new invoices |
| Discount as rupees on structure | **Absent** | Discount = enrollment % of tuition only |
| Clear override / “use school rate” | **Absent** | Saving `0` sticks as override |

**Evidence:** `frontend/app/dashboard/settings/fees-structure/page.tsx`; merge in `backend/src/controllers/fees/fees.controller.ts`, `feeBilling.controller.ts`.

### A2. Billing workflow screens

| Screen | Path | Keep? | Comment |
|--------|------|-------|---------|
| Fees overview | `/dashboard/fees` | Keep | Good daily snapshot |
| Collect | `/dashboard/fees/collect` | Keep (core) | Needs clearer bill-lines vs rate card |
| Generate | `/dashboard/fees/generate` | Keep (core) | Too many modes — simplify |
| Monthly dues | `/dashboard/fees/dues` | Keep or merge | Overlaps Defaulters |
| Defaulters | `/dashboard/fees/defaulters` | Merge with Dues | Same job: “who owes” |
| Student ledger | `/dashboard/fees/ledger` | Keep | Undo/void critical |
| Fee reports | `/dashboard/fees/reports` | Keep one | Dup with Reports → Fee collection |
| Fee Structure | settings + nav | Keep **one** entry | Dup in Settings + Fees + FeeNavHeader |
| `/fees/types` | redirect | Remove from mind | Redirect stub only |

### A3. Fee operations (API-backed)

| Operation | Works? | Clerk-facing clarity |
|-----------|--------|----------------------|
| Generate month / range | Yes | Academic year Apr–Mar hardcoded |
| Collect + advance auto | Yes | ADVANCE on receipts looks like a method they chose |
| Void payment / undo | Yes | |
| Remove bills | Yes | |
| Late fine add | Yes (dues) | Separate from Fee Structure Fine amount |
| Adjust fee heads on Collect | Saves rates only | **Does not** change open invoice totals |
| Cancel single unpaid invoice | API exists | **Not wired** in UI |

### A4. Fees — Improve / Add / Remove

**Improve**
1. Put **class monthly tuition** on Fee Structure (or big “Edit class fee” button).
2. Collect panel: show **selected invoice lines**, not generic rate preview.
3. Label Adjust: “Changes next bills, not this month’s open balance” — or make it update invoices.
4. Hide Fine / Previous Balance / Discount from “set rates” as if they were normal PKR heads.
5. One Fee Structure link; shorten FeeNavHeader to Collect · Bills · Who owes · Ledger · Rates.

**Add**
1. Inherit / reset override (class or student → school default).
2. Optional **flat PKR concession** (not only %).
3. Configurable academic session months (not only Apr–Mar).
4. After Adjust rates: optional “Rebuild open unpaid bills” (with confirmation).

**Remove / hide**
1. Duplicate Fee Structure under General Settings **or** Fees (pick one).
2. Duplicate fee collection report under Reports + Fees.
3. Default dead fee heads schools never use (keep addable, inactive by default).
4. Generate modes beyond “This month” + “Custom range” behind “More”.

---

## B. Other modules (brief inventory)

| Area | Present | Improve | Add later | Remove / quiet |
|------|---------|---------|-----------|----------------|
| Students admit + parents | Yes | Show tuition + discount clearly at admit | TC / leaving cert | — |
| Promote | Two screens | Merge Promote + Manage | — | One sidebar item |
| Classes | Yes | Label `montlyFee` “Monthly tuition (fees)” | — | Classes “Overview” if redundant |
| Employees | Yes | One Add form | — | Unused education fields not saved; merge Add Teacher into filter |
| Attendance | Mark / records / report | Optional notify from mark | Card scan (stub) | Hide “card scanning soon” or implement |
| Exams | Full path | Empty state without fake student | — | Document Studio as peer of Create; sample as default preview |
| Reports | Many | Group hubs | — | “Customised” launcher page |
| Messages | Connect / compose / history | — | — | Redirect-only menu aliases |
| Document design | Settings + Exam studio | One “School documents” | — | Triplicate designers |

---

## C. Sidebar leaf count (noise signal)

Approximate children today:

- General Settings: 5  
- Students: 6  
- Employees: 4  
- Classes: 4  
- Fees: **8**  
- Attendance: 3  
- Exams: **9**  
- Reports: **~9**  
- Messages: (compose variants via redirects)

**Recommendation:** Primary sidebar = daily work (Dashboard, Students, Fees Collect, Attendance, Exams Marks, Settings). Everything else under “More” or in-page tabs.
