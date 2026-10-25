# DEFECTS — product & fees focus

**Out of scope here:** Auth hardening, RBAC, WhatsApp-needs-internet (expected online).  
**In scope:** Fee structure truthfulness, confusing UX, noise, missing/extra product surface.

Legend: **Confirmed** = proven in code · **Suspected** = needs a live fee-clerk walkthrough · **Improve** = not a bug, product cleanup.

---

## Confirmed defects (fees & UX)

### FEE-01 — Monthly tuition not owned by Fee Structure
| | |
|--|--|
| **Severity** | High |
| **Evidence** | Billing uses `enrollment.class.montlyFee` (`feeBilling.controller.ts` ~318–321). Fee Structure ALL scope shows tuition locked / from class (`fees.controller.ts` ~225–234; UI `fees-structure/page.tsx`). |
| **Actual** | Clerk edits “Fee rates” expecting to set monthly fee; real control is Classes → `montlyFee`. |
| **Expected** | One obvious place to set monthly tuition (Fee Structure class scope, or deep-link edit). |
| **Repro** | Open Fee Structure → All students → try to set Monthly Tuition → locked. Check Classes for the real field. |
| **Next** | Add “Edit class tuition” on class scope; show helper text on ALL scope. |

### FEE-02 — Fine amount on Fee Structure never bills on generate
| | |
|--|--|
| **Severity** | High |
| **Evidence** | `linesForInvoice` drops `FINE` (`feeBilling.controller.ts:196`); resolve skips FINE (~315). Fines only via late-fine paths (~1327+). |
| **Actual** | Setting Fine = 500 on rates does nothing when generating months. |
| **Expected** | Either Fine rates drive bills, or Fine is hidden from “Set rates” and only offered on Dues. |
| **Repro** | Set Fine on Fee Structure → Generate month → open invoice → no Fine line. |
| **Next** | Hide Fine from Set rates; keep late-fine tools only. |

### FEE-03 — Collect “Adjust fee heads” does not change open balances
| | |
|--|--|
| **Severity** | High |
| **Evidence** | Modal only `saveStructure` STUDENT scope (`collect/page.tsx:1138–1145`); toast “Student fee particulars updated successfully”. |
| **Actual** | Cashier lowers transport, collects less expecting the open bill to match — open invoices stay old. |
| **Expected** | Clear copy that this is for **next** bills, **or** option to rebuild unpaid invoices. |
| **Repro** | Collect → Adjust fee heads → change amount → Save → open invoice total unchanged. |
| **Next** | Fix toast + label; optional “Rebuild unpaid bills”. |

### FEE-04 — Collect “Fee heads” panel ≠ selected invoice lines
| | |
|--|--|
| **Severity** | Medium |
| **Evidence** | Collect uses preview/rate merge while payment applies to `openInvoices` (`collect/page.tsx` ~625+; PREVIOUS_BALANCE filtered in billing). |
| **Actual** | Panel reads like “what I’m collecting today” but is a rate card. |
| **Expected** | Show line items for the selected months/invoices. |
| **Next** | Replace panel with selected-invoice breakdown. |

### FEE-05 — Saving `0` at class/student permanently overrides school rate
| | |
|--|--|
| **Severity** | Medium |
| **Evidence** | Merge map overwrites with saved amounts including 0 (`saveFeeStructure` upsert; merge ~284–292). |
| **Actual** | No “use school default” / clear override. |
| **Expected** | Inherit control or “Reset to school rate”. |
| **Next** | Add reset/inherit; distinguish empty vs zero. |

### FEE-06 — Discount is only % of tuition, not total extras
| | |
|--|--|
| **Severity** | Medium |
| **Evidence** | `discountAmount = tuition * feeDiscount%` in resolve charges (~339 area). |
| **Actual** | 10% discount does not reduce transport/admission. |
| **Expected** | Document clearly, or support % of total / flat PKR. |
| **Next** | Label at admission: “% off monthly tuition only”; roadmap flat concession. |

### FEE-07 — Academic year generate locked to Apr–Mar
| | |
|--|--|
| **Severity** | Medium |
| **Evidence** | Academic year period helpers in `feeBilling.controller.ts` (~94–95, ~498–499); generate UI modes. |
| **Actual** | Schools on other sessions get wrong “academic year” batches. |
| **Expected** | Configurable session start month on institute profile. |
| **Next** | School setting `academicYearStartMonth`. |

### FEE-08 — Duplicate Fee Structure / fee report doors
| | |
|--|--|
| **Severity** | Medium (noise) |
| **Evidence** | `Sidebar.tsx` Settings + Fees → Fee Structure; `FeeNavHeader` 8 tabs; Fees reports vs Reports fee-collection. |
| **Actual** | Same job reachable 2–3 ways; sidebar feels crowded. |
| **Expected** | One rates entry; shorter fee nav. |
| **Next** | See UX audit §1. |

### UX-01 — Result card defaults to printable sample student
| | |
|--|--|
| **Severity** | High |
| **Evidence** | `result-card/page.tsx:429` `sampleMode={true}`; `ProReportCard` sample rows. |
| **Actual** | Empty state looks like a real card (“Alexander James Bennett”). |
| **Expected** | Blank until exam+student chosen; sample behind “Preview design”. |
| **Next** | Gate print when sampleMode. |

### UX-02 — Employee form collects fields that are never saved
| | |
|--|--|
| **Severity** | Medium |
| **Evidence** | `EmployeeForm.tsx` state has university / passingYear / certifications / nationality; submit omits them; Prisma `Employee` has no matching columns. |
| **Actual** | Clerk fills them; data disappears. |
| **Expected** | Remove fields or persist. |
| **Next** | Remove until schema supports. |

### UX-03 — Dues vs Defaulters overlap
| | |
|--|--|
| **Severity** | Low–Medium (noise) |
| **Evidence** | `/fees/dues` vs `/fees/defaulters` + FeeNav both listed. |
| **Actual** | Two “who owes” mental models. |
| **Expected** | One Outstanding page with tabs. |
| **Next** | Merge UI. |

---

## Suspected (confirm with live fee data)

| ID | Title | Severity | Why suspected | Next |
|----|-------|----------|---------------|------|
| SUS-F01 | Auto-invoice on admit fails silently | Medium | Backend catch → `console.warn` only | Admit mid-year; check bills + toast |
| SUS-F02 | Challan priorBalance vs unpaid months double-count feel | Medium | Generate strips PREVIOUS_BALANCE; challan adds prior separately | Print challan with arrears |
| SUS-F03 | ADVANCE lines on ledger confuse clerks | Low | Internal method surfaces in UI | Walk ledger after overpay |
| SUS-F04 | Cancel-invoice API unused in UI | Low | Hook exists, no page uses it | Confirm clerk only has Remove/Void |

---

## Improvements (not bugs) — Improve / Add / Remove

### Improve
1. Fee Structure helper: “Monthly tuition = class setting; this page = extras & exceptions.”
2. Rename Defaulters → Overdue; Generate Invoices → Create monthly bills.
3. FeeNavHeader → 5 items max **or** drop sidebar fee children.
4. Dashboard → 4 KPIs + primary actions.
5. Classes label: “Monthly tuition (used in fees)” next to `montlyFee`.

### Add
1. Edit class tuition from Fee Structure (class scope).
2. Reset override / inherit school rate.
3. Flat PKR concession option.
4. After Adjust rates: optional rebuild unpaid bills (confirm).
5. Admit toast: bills created count / failure warning.
6. Result card: “Preview sample design” toggle (off by default).

### Remove / hide
1. Second Fee Structure sidebar link.
2. Duplicate fee collection report entry (keep one).
3. Fine / Previous Balance as editable-looking rate cards.
4. Default unused fee heads (inactive until added).
5. Generate modes beyond This month + Range (behind Advanced).
6. Unsaved employee education fields.
7. Reports “Customised” as a top-level destination.
8. Sample result card as the default view.
9. Classes Overview if it only duplicates All Classes.
10. Add Teacher as separate page (preset on Add Employee).

---

## Top 10 highest-priority findings

1. **FEE-01** — Tuition lives on Class, not Fee Structure (wrong mental model).  
2. **FEE-03** — Adjust fee heads on Collect doesn’t change what’s owed.  
3. **FEE-02** — Fine on Fee Structure never generates.  
4. **FEE-04** — Collect fee-heads panel ≠ bill lines.  
5. **UX-01** — Result card sample printable by default.  
6. **FEE-08 / nav noise** — Fee Structure ×2 + FeeNav 8 + Sidebar 8.  
7. **FEE-05** — Zero override has no inherit/reset.  
8. **FEE-06** — Discount % tuition-only (unclear to principal).  
9. **UX-02** — Employee fields collected but discarded.  
10. **FEE-07** — Academic year Apr–Mar hardcoded.

---

## Proposed testing plan (product / fees)

### Phase 1 — Fee Structure clarity (1–2 days)
- [ ] Create 2 classes with different `montlyFee`; confirm bills use class tuition, not ALL structure.  
- [ ] Set school transport; override one class; override one student (including 0); regenerate; compare invoices.  
- [ ] Set Fine on structure; generate; confirm no Fine line; add late fine from Dues; confirm Fine appears.  
- [ ] Set student discount %; confirm only tuition reduced.

### Phase 2 — Monthly clerk loop (1 day)
- [ ] Generate current month for one class.  
- [ ] Collect partial + full; overpay → advance; collect again → advance applied.  
- [ ] Adjust fee heads on Collect; confirm open invoice unchanged; confirm toast wording.  
- [ ] Void payment from ledger; balances restore.  
- [ ] Remove unpaid bill; regenerate same month.

### Phase 3 — Noise / empty states (½ day)
- [ ] Count clicks: Dashboard → set Class 5 tuition → set transport → generate → collect → print.  
- [ ] Open Result Card with no exam; ensure sample cannot be mistaken for live (or document current risk).  
- [ ] Sidebar: list duplicate destinations (Fee Structure, fee reports).

### Phase 4 — Admit & print (½ day)
- [ ] Admit student mid-year; verify which months billed; note if toast silent on failure.  
- [ ] Print receipt, challan, admission letter offline (QR may fail — note only).

### Phase 5 — Regression after fixes
- Retest FEE-01…04 and UX-01 after any UI/copy/engine change.  
- No DB wipe; use a copy of `school.db` for destructive remove/void tests.

---

## Runtime note

- Backend `:5000` offline SQLite and frontend `:3000` were healthy during discovery.  
- Full click-through of every screen as a logged-in principal was **not** completed in an automated browser (localhost blocked from isolated fetch). Smoke was HTTP health + source inspection. Prefer a short manual Phase 1–2 pass on the real desktop window next.
