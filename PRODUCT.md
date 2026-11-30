# Product

<!-- impeccable:product-schema 1 -->

## Platform

web

## Users

All school staff roles equally:
- **School Office Admin & Fee Cashier**: Daily fee collection, student admissions, monthly invoice generation, 3-part bank challans, and SMS alerts.
- **Principal / School Owner**: Financial overview, collection reports, defaulter tracking, and school-wide oversight.
- **Teachers & Staff**: Daily student attendance marking, exam marks entry, and parent communication.

## Product Purpose

**School-SMS** is a school management system built for modern educational institutions in Pakistan. It unifies student records, attendance, classes, exams, employees, PKR fee billing/ledgers, and parent SMS notifications in a single reliable workspace.

Success means school staff can run daily operations — especially fee collection, challan printing, attendance, and parent SMS alerts — quickly and accurately without internet dependency.

## Positioning

An **offline-first school office desktop application** (Electron shell + local Next.js UI + Express/Prisma API + SQLite) paired with **SMSGate** (Android phone SMS gateway) so schools can manage billing, receipts, and parent SMS alerts locally on their office PC with zero cloud lock-in, while retaining multi-tenant isolation (`schoolId`) for online deployments.

## Operating Context

- **Primary Environment:** Windows school office PCs running the offline-first Electron desktop app (`SchoolSMS.exe`) with local SQLite (`school.db`) and local file uploads.
- **Core Daily Rituals:**
  - Morning attendance marking with one-click SMS alerts to absent students' parents via SMSGate.
  - Counter fee collection (Cashier POS) with FIFO invoice allocation, Advance Wallet handling, and instant receipt printing.
  - Monthly bulk invoice generation, defaulter follow-ups, and 3-part bank challan printing.
  - Customizing SMS templates and reviewing message delivery history.

## Capabilities and Constraints

- **Currency & Locale:** All financial amounts are formatted in Pakistani Rupees (`PKR`, e.g., `PKR 2,500`).
- **Financial & Billing Invariants:**
  - Never bill or demand fees for months before a student's recorded `admissionDate`.
  - Monthly invoice generation is idempotent (checks existing active invoices and skips safely; never overwrites paid records).
  - Fee payments settle the oldest unpaid invoice first (FIFO), crediting excess to the student's Advance Wallet.
  - Strict multi-tenant isolation (`schoolId`) on all queries and mutations.
- **Messaging:** Outbound SMS is dispatched through **SMSGate** (Local Wi-Fi or Cloud Server) using E.164 (`+92...`) formatting.
- **Print Requirements:** Receipts and 3-part bank challans must remain plain, high-contrast, and print-friendly (no gradient banners on paper).

## Brand Commitments

- **Product Name:** School SMS (`School-SMS`)
- **Existing Visual System:** Governed by `.agents/rules/ux_ui_rules.md` (cool off-white canvas, white sidebar with blue active indicator, welcome bar, gradient school banner, pastel stat tiles, white `rounded-2xl` panels, calm sky-blue primary actions).

## Evidence on Hand

- Live Next.js 16 + Express + Prisma/SQLite codebase with implemented modules for Dashboard, Students, Employees, Classes, Fees (Overview, Collect, Generate, Dues, Defaulters, Ledger, Reports, Fee Rates), Attendance, Exams, Reports, Messages (SMSGate Connection, Overview, Compose, History), and General Settings.
- Local SQLite database (`backend/data/school.db`) and desktop packaging scripts (`desktop/`).

## Product Principles

1. **Offline-First Reliability:** Every core school workflow must work smoothly on a local office PC without requiring internet access.
2. **Financial Accuracy & Trust:** Billing rules (admission-date protection, idempotent generation, FIFO allocation) are non-negotiable.
3. **Print & Counter Clarity:** Receipts, challans, and POS fee collection prioritize legibility, high contrast, and fast scanning.
4. **All-Role Usability:** Admin, Principal, Cashier, and Teacher workflows share one consistent, calm interface without clutter.

## Accessibility & Inclusion

- High-contrast, plain print layouts for fee receipts and 3-part bank challans.
- Visible focus rings and `cursor-pointer` on all interactive controls.
