---
name: School-SMS
description: High-craft, Linear- and Stripe-inspired SaaS design system for School SMS with warm neutral surfaces, hairline borders, deep indigo primary actions, tabular PKR alignment, and print-ready receipts and 3-part bank challans.
colors:
  brand-primary: "#4f46e5"
  brand-primary-hover: "#4338ca"
  brand-primary-soft: "#eef2ff"
  canvas: "#fafafa"
  surface: "#ffffff"
  surface-subtle: "#f4f4f5"
  ink-strong: "#18181b"
  ink-body: "#27272a"
  ink-muted: "#71717a"
  border-hairline: "#e4e4e7"
  border-subtle: "#f4f4f5"
  status-paid-bg: "#ecfdf5"
  status-paid-text: "#047857"
  status-pending-bg: "#fffbeb"
  status-pending-text: "#b45309"
  status-overdue-bg: "#fff1f2"
  status-overdue-text: "#e11d48"
typography:
  display:
    fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
    fontSize: "1.875rem"
    fontWeight: 700
    lineHeight: 1.15
    letterSpacing: "-0.025em"
    fontFeature: "'tnum' 1"
  headline:
    fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
    fontSize: "1.5rem"
    fontWeight: 600
    lineHeight: 1.25
    letterSpacing: "-0.02em"
  title:
    fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
    fontSize: "1rem"
    fontWeight: 600
    lineHeight: 1.4
    letterSpacing: "-0.01em"
  body:
    fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
    fontSize: "0.875rem"
    fontWeight: 400
    lineHeight: 1.5
  label:
    fontFamily: "'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif"
    fontSize: "0.75rem"
    fontWeight: 500
    lineHeight: 1.35
  mono:
    fontFamily: "ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace"
    fontSize: "0.8125rem"
    fontWeight: 500
    lineHeight: 1.4
    fontFeature: "'tnum' 1"
rounded:
  control: "10px"
  card: "12px"
  full: "9999px"
spacing:
  xs: "4px"
  sm: "8px"
  md: "16px"
  lg: "24px"
  xl: "32px"
components:
  button-primary:
    backgroundColor: "{colors.brand-primary}"
    textColor: "{colors.surface}"
    rounded: "{rounded.control}"
    height: "40px"
    padding: "0 16px"
  button-primary-hover:
    backgroundColor: "{colors.brand-primary-hover}"
  button-secondary:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.control}"
    height: "40px"
    padding: "0 16px"
  kpi-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-strong}"
    rounded: "{rounded.card}"
    padding: "20px"
  panel:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.card}"
    padding: "24px"
  input:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-body}"
    rounded: "{rounded.control}"
    height: "40px"
    padding: "0 12px"
---

# Design System: School-SMS

## Overview

**Creative North Star: "Precision School Ledger"**

School-SMS is a high-craft operational workspace inspired by Linear and Stripe. Pure white cards (`#FFFFFF`) with crisp `1px` hairline borders (`#E4E4E7`) sit on a warm neutral off-white canvas (`#FAFAFA`), giving dense financial ledgers, attendance sheets, and exam records effortless clarity.

A single refined deep indigo accent (`#4F46E5`) anchors primary actions and active navigation, while muted semantic colors (emerald for collected/present, amber for pending, rose for overdue) appear strictly in small status badges and progress indicators. Visual restraint is enforced everywhere: no colored icon boxes inside KPI cards, no redundant helper subtitles, generous `24px–32px` grid spacing, and consistent `10px–12px` border radii.

**Key Characteristics:**
- Warm off-white canvas (`#FAFAFA`) with pure white cards (`#FFFFFF`), `1px` hairline `#E4E4E7` borders, and subtle elevation (no heavy drop shadows).
- Deep indigo primary brand accent (`#4F46E5`, hover `#4338CA`) for primary CTAs and active states; crisp white outline buttons (`#FFFFFF` + `#E4E4E7` border) for secondary actions.
- Strict maximum of 4 KPI cards in a single row per page, with no colored icon boxes.
- Zero filler text: clean route breadcrumbs in the top header; no welcome banners, duplicate app names, or descriptive page subtitles.
- Strict `tabular-nums` on all `PKR` currency amounts, counts, and percentages.
- Plain, high-contrast black-on-white print-ready layouts (`print:hidden` chrome) for thermal receipts and 3-part bank challans.

## Colors

A warm neutral Zinc foundation paired with a single Deep Indigo (`#4F46E5`) primary accent and muted semantic status tints used sparingly.

### Primary
- **Deep Indigo** (`#4F46E5` / `bg-indigo-600`): Primary CTA buttons, active chart series, and focus rings.
- **Deep Indigo Hover** (`#4338CA` / `hover:bg-indigo-700`): Hover state for primary CTA buttons.
- **Indigo Soft** (`#EEF2FF`): Subtle active navigation tint when needed.

### Semantic (Status Badges & Data Indicators Only)
- **Collected / Present** (`#047857` on `#ECFDF5`): Small status pills for settled invoices, connected gateways, and present attendance.
- **Pending / Partial** (`#B45309` on `#FFFBEB`): Small status pills for partial payments, pending queue items, and leave counts.
- **Overdue / Absent** (`#E11D48` on `#FFF1F2`): Small status pills for unpaid dues, absent flags, and destructive confirmations.

### Neutral
- **Canvas** (`#FAFAFA`): Warm neutral page background behind all dashboard views.
- **Surface** (`#FFFFFF`): Sidebar, top header, KPI cards, panels, modals, and secondary buttons.
- **Subtle Surface** (`#F4F4F5`): Light table headers, segmented control tracks, and row hover backgrounds.
- **Ink Strong** (`#18181B`): Headings, KPI values, and primary totals.
- **Ink Body** (`#27272A`): Table cells, form values, and body copy.
- **Ink Muted** (`#71717A`): Monochrome icons, breadcrumbs, field labels, and table column headers.
- **Hairline Border** (`#E4E4E7`): `1px` border on cards, inputs, selects, and secondary buttons.
- **Subtle Divider** (`#F4F4F5`): Internal card dividers and table row borders.

### Named Rules
- **The One-Accent Rule.** Primary CTA buttons are always Deep Indigo (`#4F46E5`), and secondary buttons are always white with a `1px` `#E4E4E7` border. Never use black, emerald, or multi-colored buttons for primary actions.
- **The Clean KPI Rule.** KPI cards are pure `#FFFFFF` with `1px` `#E4E4E7` borders and bare monochrome `#71717A` icons — never wrap KPI icons in colored/pastel boxes or circles.
- **The Four-KPI Cap.** Never place more than 4 KPI cards on a single page, laid out in one horizontal row on desktop (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).
- **The No-Double-Label Rule.** Never display the same fee amount under two names or expose internal keys (e.g. `PREVIOUS_BALANCE`) in visible fee-head lists.

## Typography

**Display & Body Font:** `'Inter', 'Plus Jakarta Sans', system-ui, -apple-system, sans-serif`
**Mono / Numeric Font:** `ui-monospace, SFMono-Regular, Menlo, Monaco, Consolas, monospace`

**Character:** Crisp geometric sans-serif with tight negative tracking on headings and strict `tabular-nums` alignment for financial ledgers, counts, and percentages.

### Hierarchy
- **Display / KPI Number** (`700`, `1.875rem`, `line-height: 1.15`, `letter-spacing: -0.025em`, `tabular-nums`): KPI card totals and summary figures.
- **Headline / Page Title** (`600`, `1.5rem`, `line-height: 1.25`, `letter-spacing: -0.02em`): Page title at the top of each view.
- **Title / Section** (`600`, `1rem`, `line-height: 1.4`, `letter-spacing: -0.01em`): Panel headers and form section titles.
- **Body** (`400`, `0.875rem`, `line-height: 1.5`): Table cells, form controls, and data values.
- **Label / Table Header** (`500`, `0.75rem`, `line-height: 1.35`, `#71717A`): Form labels, table headers, breadcrumbs, and status pills.

### Named Rules
- **The Zero-Filler-Text Rule.** Never render welcome banners, duplicate app names in the top bar, redundant helper subtitles under headings, or repetitive card footers. Use clean route breadcrumbs in the top header instead.
- **The Tabular PKR Rule.** Enforce `font-variant-numeric: tabular-nums` on all `PKR` currency amounts, counts, and percentages. Format currency as `PKR` with thousand separators (e.g. `PKR 2,500`) and right-align money columns in tables.

## Layout

- **App Shell:** Fixed-height viewport (`h-dvh`) with a collapsible `#FFFFFF` sidebar (`w-64`, `border-r border-[#E4E4E7]`), a `#FFFFFF` top header (`h-14 sm:h-16`, `border-b border-[#E4E4E7]`) with route breadcrumbs on the left and school mark + account menu on the right, and a scrollable `#FAFAFA` main canvas.
- **Grid & Spacing:** Generous `24px–32px` (`gap-6` / `space-y-6` to `gap-8`) spacing between major sections and cards.
- **List & Module Pages:**
  1. Clean page title on the left + right-aligned action buttons (Deep Indigo `#4F46E5` primary CTA + white `#E4E4E7`-bordered secondary actions).
  2. Optional single row of at most 4 KPI cards (`lg:grid-cols-4`).
  3. Single compact search/filter bar (`bg-white border border-[#E4E4E7] rounded-xl p-3`).
  4. One high-contrast white data table panel (`bg-white border border-[#E4E4E7] rounded-xl`) with light `#F4F4F5` headers and right-aligned `tabular-nums` `PKR` columns.
- **Collect Fees POS:** Two-column workspace with student search and open bills on the left, and a sticky payment summary panel on the right.
- **Print Views:** Shell chrome hidden via `print:hidden`; receipts and 3-part bank challans render in plain solid-black-on-white (`#000000` on `#FFFFFF`) with zero screen gradients.

## Elevation & Depth

Surfaces are **flat-by-default** on `#FAFAFA` using crisp `1px` `#E4E4E7` hairline borders and subtle elevation (`0 1px 2px rgba(0, 0, 0, 0.04)`) rather than heavy drop shadows.

- **Resting Card / Panel:** `bg-white border border-[#E4E4E7] shadow-[0_1px_2px_rgba(0,0,0,0.04)]`.
- **Prohibitions:** No heavy drop shadows, no glassmorphism (`backdrop-blur`), and no gradient cards on operational screens.

## Shapes

- **Cards, Panels, Tables:** `12px` (`rounded-xl`).
- **Inputs, Selects, Buttons:** `10px` (`rounded-[10px]`).
- **Status Badges & Avatars:** `rounded-full` (`9999px`).

## Components

### Buttons
- **Shape:** `10px` radius, `h-10` (`40px`), `cursor-pointer`, visible `:focus-visible` ring (`2px solid #4F46E5`).
- **Primary CTA:** `bg-[#4F46E5] text-white hover:bg-[#4338CA] font-medium`.
- **Secondary Action:** `bg-white border border-[#E4E4E7] text-[#27272A] hover:bg-[#F4F4F5] font-medium`.
- **Destructive:** `bg-white border border-rose-200 text-rose-600 hover:bg-rose-50` (with confirmation before void/cancel/delete).

### KPI Cards
- **Count:** Maximum 4 per page, single horizontal row (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).
- **Style:** `bg-white border border-[#E4E4E7] rounded-xl p-5` — muted label (`text-xs font-medium text-[#71717A]`), bold `tabular-nums` value (`text-2xl sm:text-3xl font-bold text-[#18181B]`), and bare monochrome icon (`#71717A`) with no colored icon box.

### Inputs / Fields
- **Style:** `h-10` (`40px`), `rounded-[10px]`, `border border-[#E4E4E7]`, `bg-white`, `text-sm text-[#27272A]`.
- **Focus:** `focus:border-[#4F46E5] focus:ring-2 focus:ring-[#4F46E5]/15`.
- **Labels:** Placed above inputs in `text-xs font-medium text-[#71717A]`.

### Tables
- **Header:** Light neutral (`bg-[#F4F4F5]`), `text-xs font-medium text-[#71717A]` — never a dark header bar.
- **Rows:** `border-[#F4F4F5]` dividers, `hover:bg-[#FAFAFA]`, `tabular-nums`, money right-aligned.

### Navigation
- **Top Header:** Sidebar toggle + clean route breadcrumbs on the left; signed-in school mark, name, and account menu on the right. No welcome banner or duplicate app name.
- **Sidebar:** White background (`w-64`), `School SMS` logo lockup at top, icon + label rows, expandable chevron groups. Active item uses `border-l-2 border-[#4F46E5] bg-[#F4F4F5] text-[#18181B] font-medium`.

## Do's and Don'ts

### Do:
- **Do** use `#FAFAFA` canvas, `#FFFFFF` cards, `1px` `#E4E4E7` hairline borders, and `#4F46E5` for primary CTAs.
- **Do** enforce `tabular-nums` on all `PKR` amounts, counts, and percentages, with `24px–32px` grid gaps and `10px–12px` radii.
- **Do** keep KPI cards free of colored icon boxes and cap them at 4 per row.
- **Do** show clean route breadcrumbs in the top header and omit redundant helper subtitles.
- **Do** keep print layouts for receipts and 3-part bank challans plain, solid-black-on-white, and free of screen gradients.

### Don't:
- **Don't** use colored icon boxes inside KPI cards, heavy drop shadows, or black/emerald/multi-colored primary buttons.
- **Don't** add welcome banners, duplicate app names in the top header, or descriptive subtitles under page titles.
- **Don't** use a dark sidebar or dark table header bars.
- **Don't** put more than 4 KPI cards on a page.
- **Don't** put gradient banners or decorative shadows onto printed receipts or challans.
