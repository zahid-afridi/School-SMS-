# PRINCIPAL_WORKFLOW_AUDIT

**Question:** Can a principal / fee clerk run the school office without confusion?  
**Focus:** Fees structure & money flow. Auth/roles not evaluated here.

---

## Workflow 1 — Set up fees for the year

| Step | What principal expects | What the app does | Gap |
|------|------------------------|-------------------|-----|
| 1 | “Set Class 5 monthly fee = 3000” | Create/edit class → `montlyFee` | Fee Structure does **not** own this number |
| 2 | “Transport 500 for everyone” | Fee Structure → All students → Transport | OK |
| 3 | “Class 8 transport 800” | Fee Structure → Specific class | OK |
| 4 | “Ali gets transport free” | Fee Structure → Student → 0 | Works, but `0` is permanent override (no “inherit”) |
| 5 | “Ali 10% fee discount” | Add Student / enrollment `feeDiscount` | Only % of **tuition**, not transport |
| 6 | “Fine is 100/day late” | May set Fine on Fee Structure | **Does nothing** on generate; late fine is a separate Dues tool |

**Verdict:** Engine works once explained; **setup is split across Classes + Fee Structure + Admission**, so clerks get lost.

**Next action:** Single “Fee rates” wizard: Class tuition → School extras → Exceptions → Discounts.

---

## Workflow 2 — Monthly billing

| Step | Expectation | App | Gap |
|------|-------------|-----|-----|
| Generate October bills | One button “Generate this month” | Generate page with 4 modes | Too many choices; Apr–Mar academic year fixed |
| Skip before admission | Don’t bill months before join | Code skips pre-admission | OK |
| Don’t double-bill | Skip if bill exists | Skips / can revive cancelled | OK |
| Once fees (admission) | Only first time | ONCE cycle | OK |

**Next action:** Default UI = “Generate **current month** for class/all”. Hide range/year under Advanced.

---

## Workflow 3 — Collect fees (daily counter)

| Step | Expectation | App | Gap |
|------|-------------|-----|-----|
| Find student | Search | Collect search | OK |
| See what they owe | Open months + amounts | Open invoices list | OK |
| See line items for those months | Tuition + transport breakdown | “Fee heads” panel shows **rate card / preview**, not necessarily selected invoice lines | **Confusing** |
| Change transport then collect less | Adjust on Collect | Saves future rates only | **Open bills unchanged** — confirmed product defect |
| Overpay | Keep credit | Goes to advance | OK but receipt may say ADVANCE |
| Print receipt | Print | FeeReceiptModal | OK |
| Mistake → undo | Void | Ledger void | OK |

**Next action:** Rename Adjust; show invoice lines for selected months; optional rebuild unpaid bills.

---

## Workflow 4 — Who is overdue?

| Screen | Purpose today |
|--------|----------------|
| Monthly Dues | Invoice-centric unpaid list + late fine |
| Defaulters | Student-centric overdue |

**Principal:** “Just show who hasn’t paid.”  
**Noise:** Two menus + similar reports elsewhere.

**Next action:** One “Outstanding” page with tabs: By student | By bill | Late fine tools.

---

## Workflow 5 — Admission day

1. Add Student (all fields + parents) → OK.  
2. Auto invoices may run in background; failure is quiet (`console.warn` on backend).  
3. Admission letter / ID card available; letter QR uses online QR API (offline print risk).

**Next action:** Surface “Bills created: …” or warning on admit success toast.

---

## Workflow 6 — Attendance → message parents

Mark sheet and WhatsApp compose are **separate**. Online WhatsApp is expected. No product bug that “needs internet” — just a two-step workflow.

**Improve:** “Notify absentees” button on mark screen (optional).

---

## Workflow 7 — Exams → print result card

Create → schedule → marks → result card.  
**Noise:** Empty result card shows **sample** student “Alexander James Bennett” — easy to print fake cards.

**Next action:** Blank empty state; “Preview sample design” toggle.

---

## Workflow 8 — Hire staff

Add Employee / Add Teacher nearly same form. Education fields (university, certifications, …) appear but are **not saved** (only qualification → education).

**Next action:** Remove unsaved fields or persist them; merge Add Teacher into Add Employee with role preset.

---

## Missing school-office features (not bugs — roadmap)

| Missing | Principal need |
|---------|----------------|
| Transfer / leaving certificate | Leaving students |
| Academic year master + rollover | Clean year switch |
| Timetable / homework | Teaching ops (optional for office SMS) |
| Payroll | Salary beyond storing employee.salary |
| Library | Beyond “Librarian” designation |

---

## Priority order for principals

1. Fix Fee Structure mental model (tuition + Fine + Adjust).  
2. Cut fee/nav duplicates (Dues/Defaulters, Fee Structure ×2, FeeNav + Sidebar).  
3. Quiet Collect + Result Card empty states.  
4. Merge overlapping student/employee/exam entry points.  
5. Roadmap: TC, year object, flat discount.
