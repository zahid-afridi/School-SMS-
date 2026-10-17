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

## 2. Lightning-Fast Execution & Tool Usage Rules

To keep pairing sessions smooth, fast, and token-efficient:

* **Direct Code Modifications Only**:
  * ALWAYS use native IDE editing tools (`replace_file_content`, `multi_replace_file_content`, or `write_to_file`).
  * **NEVER** write or execute scratch Python/shell scripts to search-and-replace text in project files. Apply edits directly to the target file.
* **No Unsolicited Background Build Loops**:
  * **DO NOT** launch background terminal compilation tasks, heavy builds (`npm run build`, `next build`), or long typechecks (`npx tsc`) unless explicitly requested by the user in the prompt.
  * Never poll or loop `manage_task` on background tasks. Wait for system notifications.
* **Surgical & Precise Edits**:
  * Target only the exact block of code that needs changing.
  * Never wipe out unrelated functions, comments, or docstrings.
* **Action First, No Fluff**:
  * Avoid long planning preambles when a direct edit or fix is requested. Read the file, make the change, and provide a concise summary.

---

## 3. World-Class UI/UX Design System (The "Amazing UI" Standard)

The user wants clean, stunning, modern interfaces (Linear/Stripe caliber). Every page must look visually polished, intuitive, and clutter-free:

### Layout & Information Architecture
* **2-Column Cashier Layout**:
  * **Left Column (3/5 width)**: Primary data and selection workspace (e.g. Unpaid Monthly Invoices).
  * **Right Column (2/5 width)**: Sticky checkout terminal that stays in view as the user scrolls.
* **Zero Duplicate Numbers**:
  * Never display the same financial number under multiple conflicting names in multiple boxes.
  * **Filter Internal Synthetic Keys**: When displaying fee particulars, always exclude internal system keys like `PREVIOUS_BALANCE` so they are not mistaken for recurring fee heads.
* **Collapsible Secondary Inputs**:
  * Keep secondary fields (Cheque number, cashier notes, fee particulars adjustments) collapsed or in clean accordions until requested.
* **1-Click Convenience**:
  * Provide quick action presets: `[Up to Now]`, `[Select All]`, `[Clear]`, `[Fill Exact]`.
  * Ensure all buttons, checkboxes, and interactive cards have `cursor-pointer`.

### Aesthetic & Color Palette
* **Backgrounds & Cards**:
  * Clean `bg-slate-50` page backgrounds with pure `bg-white` cards.
  * Subtle borders (`border-slate-200/80` or `border-slate-100`) and soft shadows (`shadow-xs` or `shadow-sm`).
  * Generous rounded corners (`rounded-xl` for items, `rounded-2xl` for major cards).
* **Semantic Accent Colors**:
  * **Emerald / Green** (`bg-emerald-600`, `text-emerald-700`, `bg-emerald-50`): Used for payments, cleared balances, official receipts, and primary action buttons.
  * **Rose / Red** (`text-rose-600`, `bg-rose-50`, `border-rose-200`): Used for outstanding dues, unpaid badges, and overdue warnings.
  * **Blue / Indigo** (`bg-blue-600`, `text-blue-700`, `bg-blue-50`): Used for active selections, current month badges, and invoice lookups.
  * **Amber / Yellow** (`text-amber-700`, `bg-amber-50`): Used for partial payments and bill generation reminders.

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
