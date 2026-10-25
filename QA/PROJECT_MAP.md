# PROJECT_MAP — SchoolSMS (discovery)

**Date:** 2026-10-24  
**Scope:** Product map for principals / fee clerks — not a security audit.  
**Runtime check:** Backend `http://127.0.0.1:5000/health` → OK (offline SQLite). Frontend `:3000` → OK. OpenWA `:2785` → not running (WhatsApp optional; online expected when used). Isolated browser fetch cannot open localhost; UI conclusions are from source + HTTP smoke.

---

## 1. What this product is

Offline-first **school office desktop app**: Electron shell → local Next.js UI (`:3000`) + Express/Prisma API (`:5000`) + SQLite under a school data folder. Optional OpenWA for WhatsApp messaging.

| Layer | Path | Role |
|-------|------|------|
| Desktop | `desktop/electron/main.mjs` | Starts services, opens UI |
| Frontend | `frontend/` (Next.js App Router) | All office screens |
| Backend | `backend/src/` | REST `/api/*`, SQLite offline |
| Data | `backend/data/school.db` (+ uploads) | School records |
| WhatsApp | `OpenWA/` + `backend/src/services/whatsapp/` | Messaging gateway (optional) |

---

## 2. Modules (principal view)

| Module | What it does today | Main screens |
|--------|--------------------|--------------|
| **Institute** | School name, logo, document look | Settings → Institute Profile, Document Design |
| **Classes** | Class + sections + **monthly tuition** (`montlyFee`) | Add Class, All Classes, Sections |
| **Students** | Admit, parents, promote, ID/admission letter | Add Student, All Students, Promote |
| **Employees** | Staff/teachers + login credentials | Add Employee, Add Teacher, lists |
| **Fees** | Rates, generate bills, collect, ledger, dues | Fees overview + 7 fee pages + Fee Structure |
| **Attendance** | Mark / records / report (students) | Attendance students → mark |
| **Exams** | Create, schedule, marks, print cards/sheets | Exams tree (9 sidebar items) |
| **Reports** | Info, attendance, fee collection, accounts | Reports tree + hub |
| **Messages** | WhatsApp connect, compose, history | Connection, Compose, History |

**Not in the product:** timetable, homework, payroll, library borrowing, transfer certificate (TC). “Librarian” is only a job title.

---

## 3. Fee engine (mental map)

```
Class.montlyFee  ──► MONTHLY TUITION on each bill
       │
Fee Structure amounts (school → class → student override)
       │              (transport, admission, exam fee, …)
Enrollment.feeDiscount % ──► DISCOUNT line (tuition only)
       │
Generate invoices (per month / range)
       │
Collect payment → open invoices → leftover → advance wallet
```

**Important:** Monthly tuition is **not** edited on Fee Structure for “All students”. It comes from **Classes**. Fee Structure sets *extra* heads and class/student overrides.

---

## 4. Navigation reality

- Sidebar has **many leaf links** (Fees 8, Exams 9, Reports ~9, …).
- Fee pages **also** show `FeeNavHeader` (8 tabs) → same destinations twice.
- **Fee Structure** appears under General Settings **and** Fees.
- Several routes only redirect (legacy URLs, message type shortcuts).

---

## 5. Data model (fees-relevant)

| Model | Purpose |
|-------|---------|
| `Class.montlyFee` | Base monthly tuition |
| `FeeParticular` | Fee head definition (MONTHLY / ONCE) |
| `FeeStructure` + items | Amounts by scope ALL / CLASS / STUDENT |
| `StudentEnrollment.feeDiscount` | % off tuition |
| `FeeInvoice` + items | Monthly (or once) bills |
| `FeePayment` + allocations | Receipts; ADVANCE = wallet use |
| `Student.advanceBalance` | Credit for next payments |

Schemas: `backend/prisma/schema.sqlite.prisma` (offline) and `schema.prisma` (online Postgres twin).

---

## 6. Improve / Add / Remove (product compass)

See companion reports. Short map:

| | Fees | Rest of app |
|---|------|-------------|
| **Improve** | One place for tuition; clearer Collect vs rates; less jargon | Fewer nav doors; quieter dashboards |
| **Add** | Inherit/clear override; edit class tuition from Fee Structure; flat discount option | Optional later: TC, year rollover |
| **Remove / hide** | Fake-editable Fine / Previous Balance as rates; duplicate fee report links; unused form fields | Sample result-card as default; Customised reports hub; dual settings school page |

---

## 7. How to read the other reports

| File | Contents |
|------|----------|
| `FEATURE_INVENTORY.md` | What exists vs missing; fee inventory depth |
| `PRINCIPAL_WORKFLOW_AUDIT.md` | Day-to-day office flows, gaps |
| `UX_AND_TOAST_AUDIT.md` | Noise, labels, toasts (product tone) |
| `DEFECTS.md` | Confirmed / suspected / improvements — **fees & UX first** |
