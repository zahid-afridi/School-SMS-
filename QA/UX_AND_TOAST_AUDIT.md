# UX_AND_TOAST_AUDIT — noise, labels, messages

**Goal:** Find screens that feel busy or teach the wrong idea. Not a security/toast-injection review.

---

## 1. Navigation noise (highest impact)

### Sidebar overload
`frontend/app/components/Sidebar.tsx` exposes nearly every page as a peer link.

| Problem | Example | Simplify to |
|---------|---------|-------------|
| Fees has 8 children | Overview, Collect, Ledger, Generate, Dues, Defaulters, Reports, Structure | Collect, Outstanding, Ledger, Generate, Rates |
| Fee Structure twice | Settings + Fees | Fees only (or Settings only) |
| Exams has 9 children | Studio beside Create/Marks | Create, Marks, Printables ▾ |
| Reports ~9 + hub | Fee collection again under Fees | Grouped hub; one fee report |
| Employees 4 | Add Emp, Add Teacher, All, Teachers | Add Staff, All Staff (filter Teacher) |
| Students promote ×2 | Promote + Manage promotion | One Promotion |

### Fee pages: second nav bar
`FeeNavHeader.tsx` repeats **8** destinations on every fee screen.  
**Effect:** Sidebar + page tabs + page title = three layers saying the same thing.

**Recommendation:** Keep **either** sidebar Fees children **or** FeeNavHeader (prefer compact in-page tabs: Collect · Bills · Outstanding · Ledger · Rates).

---

## 2. Fee Structure screen noise

Path: `/dashboard/settings/fees-structure`

| UI element | Issue | Fix |
|------------|-------|-----|
| Scope buttons OK | Labels fine (“All students / class / student”) | Keep |
| Base tuition locked | Clerk wonders why they can’t type tuition | Edit class tuition here |
| Keys like `MONTHLY_TUITION` | Technical noise for office staff | Hide keys; show labels only |
| Fine / Previous balance / Discount cards | Look like normal rates | Mark “Auto / not set here” or hide from Set rates |
| Two tabs (Set rates / Manage heads) | OK for advanced users | Keep; default Set rates |
| FeeNavHeader on top | Same as other fee pages | Reduce |

---

## 3. Collect screen noise

Path: `/dashboard/fees/collect`

| Area | Noise | Expected |
|------|-------|----------|
| Fee heads / Adjust panel | Looks like “what I’m charging today” | Show selected months’ invoice lines |
| Adjust fee heads | Suggests changing this payment | Copy: “For future bills only” |
| Payment methods | Internal ADVANCE may appear in history | “Credit applied” wording |
| Too many cards/panels | Counter needs: student → due → pay → print | Collapse secondary tools |

---

## 4. Other noisy screens

| Screen | What’s noisy | Quiet version |
|--------|--------------|---------------|
| Dashboard | Many KPI cards + attendance + payments + exams | 4 numbers + Collect / Mark attendance / Add student |
| Result card (no selection) | Fake student + sample marks | “Select exam and student” + optional Preview design |
| Reports hub + Customised | Customised only launches same reports | Drop Customised as top entry |
| Document design places | Settings + Exam Document Studio + per-doc designers | One School documents hub |
| Add Employee | Fields that never save | Remove university / passing year / certifications until backend supports |
| Classes Overview | Extra hop before All Classes | Link Overview → All Classes |

---

## 5. Labels principals struggle with

| Current | Prefer |
|---------|--------|
| Defaulters | Overdue students / Unpaid |
| Generate Invoices | Create monthly bills |
| Fee Structure / Fee rates | Fee rates (school / class / student) |
| montlyFee (typo everywhere) | Monthly tuition (keep API key later) |
| PREVIOUS_BALANCE | Arrears (automatic) |
| ADVANCE (method) | Paid from advance / Credit |
| ALL_STUDENTS scope in copy | Whole school |
| Document Studio | Print layouts / School letterhead |

---

## 6. Toasts — product clarity (not spam inventory)

Patterns are mostly fine (`react-hot-toast`, top-center). Issues that mislead clerks:

| Toast / message | Where | Problem | Better |
|-----------------|-------|---------|--------|
| Success after Adjust fee heads | Collect | Sounds like bill updated | “Saved rates for next bills. Open invoices unchanged.” |
| “Pre-filled realistic 4-term marks!” | ProReportCard | Feels like real data | “Sample design only — not saved” |
| Admit success without bill warning | Add Student | Auto-generate may have failed silently | Include “X bills created” or “Bills not created: …” |
| WhatsApp “Message sent” | Compose / defaulters | Accepted by gateway ≠ parent read | “Queued / handed to WhatsApp” (OK if online) |
| Card scanning soon | Attendance | Dead promise | Hide tab until ready |
| Login “Logged in successfully!” | Login | Fine | Keep |

**Loading / empty:** Many list pages use `PageLoader`. Weaker empty/error on some exam/collect flows — prefer one empty illustration + primary CTA rather than blank grids.

---

## 7. Improve / Add / Remove (UX only)

**Improve:** Sidebar density; FeeNav duplication; Collect panel truthfulness; result-card empty state; fee jargon.

**Add:** Short helper text under Fee Structure: “Monthly tuition is set on each Class. This screen sets extras and exceptions.”

**Remove:** Sample-as-default; Customised reports entry; unsaved employee fields; redirect-only message menu items from any visible nav; second Fee Structure link.
