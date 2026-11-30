---
name: School-SMS
description: Clean, brandable, high-contrast school office design system with crisp tabular PKR alignment and print-ready receipts and 3-part bank challans.
colors:
  brand-sky: "#0284c7"
  brand-sky-hover: "#0369a1"
  brand-sky-indicator: "#0ea5e9"
  canvas: "#f5f7fb"
  surface: "#ffffff"
  surface-subtle: "#f8fafc"
  ink-strong: "#0f172a"
  ink-body: "#1e293b"
  ink-muted: "#64748b"
  border-hairline: "#f1f5f9"
  border-input: "#e2e8f0"
  status-paid-bg: "#ecfdf5"
  status-paid-text: "#047857"
  status-due-bg: "#fff1f2"
  status-due-text: "#e11d48"
  status-partial-bg: "#fffbeb"
  status-partial-text: "#b45309"
  tile-peach-bg: "#fff7ed"
  tile-mint-bg: "#ecfdf5"
  tile-sky-bg: "#f0f9ff"
  tile-butter-bg: "#fffbeb"
typography:
  display:
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.2
    letterSpacing: "-0.02em"
  headline:
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.015em"
  title:
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
  body:
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "var(--font-geist-sans), system-ui, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
  mono:
    fontFamily: "var(--font-geist-mono), ui-monospace, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "'tnum' 1"
rounded:
  lg: "12px"
  xl: "12px"
  2xl: "16px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.brand-sky}"
    textColor: "{colors.surface}"
    rounded: "{rounded.xl}"
    height: "44px"
    padding: "0 16px"
  button-primary-hover:
    backgroundColor: "{colors.brand-sky-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.xl}"
    height: "44px"
    padding: "0 16px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.2xl}"
    padding: "20px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.xl}"
    height: "44px"
    padding: "0 12px"
---

# Design System: School-SMS

## Overview

**Creative North Star: "The Calm School Ledger"**

School-SMS is an everyday operational workspace for school offices, principals, fee cashiers, and teachers. Its visual language is calm, brandable, and clutter-free: crisp white panels float on a cool off-white canvas (`#f5f7fb`), high-contrast slate typography keeps dense financial and attendance tables scannable, and a single sky-blue accent (`#0284c7`) guides primary actions without visual noise.

Icons are used sparingly for navigation, status, and primary affordances — never as decorative clutter. Every school's own logo, name, and profile sit cleanly in the shell and school banner, while print surfaces (fee receipts and 3-part bank challans) strip away all screen gradients and shadows in favor of crisp black-on-white paper contrast.

**Key Characteristics:**
- Cool off-white canvas (`#f5f7fb`) with crisp white `rounded-2xl` panels and subtle `1px` hairline borders (`#f1f5f9`).
- Single brand sky-blue accent (`#0284c7`) for navigation indicators, links, and primary actions.
- Pastel stat tiles reserved strictly for summary KPI rows (at most one row per page).
- Tabular numeric alignment (`tabular-nums`) and right-aligned `PKR` currency columns across all ledgers, invoices, and reports.
- Dedicated print-ready mode (`print:hidden` chrome, plain high-contrast paper layout) for receipts and 3-part bank challans.

## Colors

A restrained neutral-first palette anchored by one calm sky-blue primary accent and soft semantic tints for financial states.

### Primary
- **Brand Sky** (`#0284c7` / `bg-sky-600`): Primary action buttons, active links, and focus accents.
- **Brand Sky Hover** (`#0369a1` / `hover:bg-sky-700`): Hover state for primary buttons.
- **Brand Sky Indicator** (`#0ea5e9` / `border-sky-500`): Left-edge active indicator bar in the sidebar navigation.

### Semantic & Stat Tiles
- **Paid / Success** (`#047857` on `#ecfdf5`): Settled invoices, connected gateways, and positive balance confirmations.
- **Due / Overdue** (`#e11d48` on `#fff1f2`): Unpaid dues, absent badges, and destructive action warnings.
- **Partial / Pending** (`#b45309` on `#fffbeb`): Partial fee payments, pending messages, and configuration notices.
- **Pastel Stat Tiles** (max 1 row per page): Peach (`#fff7ed`), Mint (`#ecfdf5`), Sky (`#f0f9ff`), and Butter (`#fffbeb`) with matching tinted icon circles.

### Neutral
- **App Canvas** (`#f5f7fb`): Background behind all dashboard panels.
- **Surface White** (`#ffffff`): Sidebar, top header, cards, modals, and table panels.
- **Subtle Surface** (`#f8fafc` / `bg-slate-50`): Active nav fill, table row hover, and quiet secondary containers.
- **Ink Strong** (`#0f172a` / `text-slate-900`): Page titles, stat numbers, and total amounts.
- **Ink Body** (`#1e293b` / `text-slate-800`): Primary table cells, form values, and body copy.
- **Ink Muted** (`#64748b` / `text-slate-500`): Field labels, table headers, and secondary metadata.
- **Hairline Border** (`#f1f5f9` / `border-slate-100`): Panel borders and table row dividers.
- **Input Border** (`#e2e8f0` / `border-slate-200`): Form inputs, selects, and secondary button strokes.

### Named Rules
- **The One-Accent Rule.** Primary sky blue (`#0284c7`) is reserved for primary actions and active navigation. Do not paint entire modules emerald, indigo, or rainbow blocks.
- **The No-Double-Label Rule.** Never display the same fee amount under two names or expose internal keys (e.g. `PREVIOUS_BALANCE`) in visible fee-head lists.

## Typography

**Display & Body Font:** `Geist Sans` (`var(--font-geist-sans), system-ui, sans-serif`)
**Mono / Numeric Font:** `Geist Mono` (`var(--font-geist-mono), ui-monospace, monospace`)

**Character:** Clean, neutral geometric sans-serif paired with tabular numerals for effortless scanning of student rolls, dates, receipt numbers, and `PKR` amounts.

### Hierarchy
- **Display / Stat Number** (`700`, `1.875rem` / `text-3xl`, `line-height: 1.2`): KPI tile totals and dashboard summary figures.
- **Headline / Page Title** (`600`, `1.5rem` / `text-2xl`, `tracking-tight`): Top-of-page module titles and school banner name.
- **Title / Section** (`600`, `1rem` / `text-base`, `line-height: 1.4`): Panel headers and card group titles.
- **Body** (`400`, `0.875rem` / `text-sm`, `line-height: 1.5`): Table cells, form controls, and descriptions.
- **Label / Table Header** (`500`, `0.75rem` / `text-xs`, `text-slate-500`): Form labels, table column headers, and status pills.

### Named Rules
- **The Tabular PKR Rule.** All tables and financial figures use `font-variant-numeric: tabular-nums`. Currency values always format as `PKR` with thousand separators (e.g. `PKR 2,500`) and right-align in table columns.

## Layout

- **App Shell:** Fixed-height viewport (`h-dvh`) with a collapsible white left sidebar, a white top welcome bar (`Welcome to School SMS` on the left; school name, mark, notifications, and account menu on the right), and a scrollable `#f5f7fb` main canvas.
- **Dashboard Pattern:** Full-width school banner (`rounded-2xl`, `bg-gradient-to-r from-sky-500 via-sky-400 to-amber-200`) showing the school's real name, contact details, and circular logo; followed by up to 4 equal pastel stat tiles; followed by an asymmetric `lg:grid-cols-5` split (left `col-span-3` table/list, right `col-span-2` summary/chart).
- **List Pages:** Page header + single primary action + single-line filter bar + one white table panel.
- **Collect Fees POS:** Two-column workspace with student search and open bills on the left, and a sticky payment summary panel on the right.
- **Print Views:** Shell chrome (`Header`, `Sidebar`, overlays) is hidden via `print:hidden`; receipts and 3-part bank challans render in plain high-contrast black-and-white with zero screen gradients.

## Elevation & Depth

Surfaces are **flat-by-default** and rely on clean white-on-canvas contrast (`#ffffff` on `#f5f7fb`) plus `1px` hairline borders (`#f1f5f9`).

- **Resting Panel Shadow:** `shadow-sm` (`0 1px 2px 0 rgb(0 0 0 / 0.05)`) on white `rounded-2xl` panels.
- **Prohibitions:** No heavy drop shadows, no glassmorphism (`backdrop-blur`), and no thick gray outer frames.

## Shapes

- **Panels & School Banner:** `rounded-2xl` (`16px`).
- **Stat Tiles, Inputs, Selects, Buttons:** `rounded-xl` (`12px`).
- **Status Badges & Avatars:** `rounded-full` (`9999px`) or `rounded-lg` (`8px`) for compact inline badges.

## Components

Components are restrained, tactile, and immediately recognizable to school office staff.

### Buttons
- **Shape:** `rounded-xl` (`12px`), `cursor-pointer`, visible `:focus-visible` ring (`2px solid #2563eb`).
- **Primary:** `bg-sky-600 text-white hover:bg-sky-700`, height `40px–44px` (`44px` minimum on mobile touch targets).
- **Secondary:** `bg-white border border-slate-200 text-slate-700 hover:bg-slate-50`.
- **Text Action (`See details`):** Text link with chevron, never a heavy filled button.

### Cards / Containers
- **Corner Style:** `rounded-2xl` (`16px`).
- **Background:** `#ffffff` with `border border-slate-100` and `shadow-sm`.
- **Internal Padding:** `p-5` (`20px`) or `p-6` (`24px`).

### Inputs / Fields
- **Style:** `h-11` (`44px`), `rounded-xl`, `border border-slate-200`, `bg-white`, `text-sm text-slate-800`.
- **Focus:** `focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15`.
- **Labels:** Placed above inputs in `text-xs font-medium text-slate-600`.

### Tables
- **Header:** Light background (`bg-slate-50`), `text-xs font-medium text-slate-500` — never a dark header bar.
- **Rows:** `border-slate-100` dividers, `hover:bg-slate-50`, `tabular-nums`, money right-aligned.

### Navigation
- **Sidebar:** White background, small logo lockup at top, icon + label rows, expandable chevron groups.
- **Active Item:** `border-l-2 border-sky-500 bg-slate-50 text-slate-900`. Inactive items stay muted slate.

## Do's and Don'ts

### Do:
- **Do** keep every screen clean, brandable to the signed-in school, and clutter-free with minimal icons.
- **Do** right-align all `PKR` amounts and enforce `tabular-nums` in tables and POS summaries.
- **Do** keep print layouts for receipts and 3-part bank challans plain, high-contrast, and free of screen gradients.
- **Do** confirm destructive actions (void, cancel, delete) and add `cursor-pointer` to every clickable control.

### Don't:
- **Don't** use a dark sidebar or dark table header bars.
- **Don't** stack more than one row of pastel stat tiles on a single page.
- **Don't** invent fake modules, hardcoded school names, or placeholder totals.
- **Don't** put gradient banners or decorative shadows onto printed receipts or challans.
