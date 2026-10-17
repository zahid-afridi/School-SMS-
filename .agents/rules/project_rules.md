---
trigger: always_on
description: "Master project handbook for School-SMS: instant project mental model, lightning-fast execution rules, premium UI/UX design standards, and school domain invariants for Antigravity"
---

# School-SMS: Master Antigravity Agent Handbook & Rules

Welcome! You are collaborating on **School-SMS**, an enterprise-grade, multi-tenant School Management System designed for modern educational institutions in Pakistan.

---

## 1. Project Blueprint & Mental Model

Before touching code, understand the stack and architecture:

* **Frontend (`/frontend`)**:
  * Next.js 16 (App Router), React 19, TypeScript.
  * **Styling**: Tailwind CSS v4, custom utility classes, Lucide icons, and `react-icons/fa`.
  * **State & Data**: Redux Toolkit (RTK Query in `redux/features/`), React Hook Form, React Hot Toast.
  * **Key Pages**:
    * `/dashboard/fees/collect`: Cashier POS terminal for collecting fees & printing receipts.
    * `/dashboard/fees/generate`: Bulk monthly invoice generator (calendar year, academic year, custom range).
    * `/dashboard/fees/dues`: Invoice manager & 3-part bank challan print studio.
    * `/dashboard/fees/ledger/[studentId]`: Complete student fee ledger and payment history.
    * `/dashboard/fees/reports`: Collection analytics, payment method breakdown, class-wise reports.
    * `/dashboard/settings/fees-structure`: Class base tuition fees, particulars, and student-level concessions.
* **Backend (`/backend`)**:
  * Node.js, Express (ESM modules), TypeScript.
  * **Database & ORM**: Prisma ORM with multi-tenant schema.
  * **Security**: JWT authentication, `auth("ADMIN")`, and mandatory `requireSchoolId(req)` tenant isolation.
* **Currency & Locale**: All amounts are formatted in Pakistani Rupees (**PKR**), e.g., `PKR 2,500`.

---

## 2. Speed rules (the user vibe-codes)

The user will not name files, line numbers, or components. They describe the screen in normal words ("collect fees", "dashboard", "make this card softer"). You find the page. You never ask them for a path.

One message changes **one screen**, then you stop. You touch more screens only when they say "all pages", "the whole app", or "every screen".

Do this, in order:

1. Match their words to the map below. Open that file and edit it.
2. If the words are not in the map, open the one folder under `frontend/app/dashboard/` whose name matches. Do not search `OpenWA`, `backend`, or the whole repo.
3. Open `backend/` only when they talk about saving, a wrong number, a database, or an error from the server.
4. Edit with the IDE edit tool. Do not write a script to change files.
5. Stop. Do not start `npm run build`, `next build`, or `tsc`. Do not open a browser. Do not click through the app. Do not launch a second agent.

| They say | Open this file |
|---|---|
| dashboard, home | `frontend/app/dashboard/page.tsx` |
| collect fees, take payment, receipt | `frontend/app/dashboard/fees/collect/page.tsx` |
| generate bills, invoices | `frontend/app/dashboard/fees/generate/page.tsx` |
| dues, monthly bills | `frontend/app/dashboard/fees/dues/page.tsx` |
| defaulters | `frontend/app/dashboard/fees/defaulters/page.tsx` |
| fee history, ledger | `frontend/app/dashboard/fees/ledger/page.tsx` |
| fee report | `frontend/app/dashboard/fees/reports/page.tsx` |
| fee rates, fee structure | `frontend/app/dashboard/settings/fees-structure/page.tsx` |
| fees home | `frontend/app/dashboard/fees/page.tsx` |
| students | `frontend/app/dashboard/students/page.tsx` |
| attendance | `frontend/app/dashboard/attendance/page.tsx` |
| exams | `frontend/app/dashboard/exams/page.tsx` |
| sidebar, menu | the shared sidebar component under `frontend/app/components/` |

Sidebar and top bar are the shell. Change those only when they mention the menu, sidebar, or header. A request about one page does not include a shell rewrite.

---

## 3. UI

Every screen follows [`.agents/rules/ux_ui_rules.md`](ux_ui_rules.md). That file is the visual system for Antigravity and other agents: light sidebar, welcome bar, gradient school banner, pastel stat tiles, white panels. Do not invent a second look, and do not limit the system to one page.

Fee behavior that still applies while restyling:

* Collect fees keeps a left workspace and a sticky payment panel.
* Never show the same amount under two names. Hide internal keys such as `PREVIOUS_BALANCE` from fee-head lists.
* Quick actions stay available where they already exist: `[Up to Now]`, `[Select All]`, `[Clear]`, `[Fill Exact]`.
* Clickable controls use `cursor-pointer`.

---

## 4. Domain & Financial Invariants (School Billing Rules)

These business rules must NEVER be broken in frontend or backend code:

1. **Student Admission Date Protection**:
   * Never bill or demand fees from a student for calendar or academic months **before their recorded `admissionDate`**.
2. **Safe, Idempotent Generation**:
   * Monthly invoice generation must always check for existing active invoices and skip them safely.
   * Never reset balances, duplicate invoices, or overwrite paid records.
3. **FIFO Payment Allocation**:
   * Fee payments automatically settle the **oldest unpaid invoice first** (First-In, First-Out).
   * Any excess payment beyond current dues must be credited to the student's **Advance Wallet**.
4. **Tenant Isolation**:
   * Every database query, aggregation, and mutation must validate and filter by `schoolId`.

---

## 5. Communication & Output Rules

* **Clickable Markdown Links**: Format all file paths and symbols as clickable links with file URIs (e.g., `[collect/page.tsx](file:///run/media/zahid/New%20Volume/MY%20CODE/school-sms/frontend/app/dashboard/fees/collect/page.tsx)`).
* **Concise & Direct**: Focus on what was modified, why, and how to verify it.
