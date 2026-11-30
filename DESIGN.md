---
name: School-SMS
description: Ultra-clean, high-contrast school office design system with monochrome KPI cards, strict Brand Sky primary actions, zero filler text, tabular PKR alignment, and print-ready receipts and 3-part bank challans.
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
  border-card: "#e2e8f0"
  status-paid-bg: "#ecfdf5"
  status-paid-text: "#047857"
  status-due-bg: "#fff1f2"
  status-due-text: "#e11d48"
  status-partial-bg: "#fffbeb"
  status-partial-text: "#b45309"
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
  kpi-card:
    backgroundColor: "{colors.surface}"
    textColor: "{colors.ink-strong}"
    rounded: "{rounded.2xl}"
    padding: "20px"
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

School-SMS is an everyday operational workspace for school offices, principals, fee cashiers, and teachers. Its visual language is ultra-clean, modern, and strictly clutter-free: crisp white surfaces (`#ffffff`) with `1px` `slate-200` (`#e2e8f0`) borders rest on a cool off-white canvas (`#f5f7fb`), monochrome slate icons (`#64748b`) keep visual noise near zero, and a single Brand Sky accent (`#0284c7`) anchors every primary action.

There is zero filler text: no welcome banners, no duplicate app names in the top bar, no descriptive page subtitles, and no redundant card footers. The top header carries clean route breadcrumbs, list pages open directly into title + actions + compact filter + high-contrast data table, and print views (fee receipts and 3-part bank challans) render in plain black-on-white contrast.

**Key Characteristics:**
- Neutral white cards (`#ffffff`) with `1px` `slate-200` (`#e2e8f0`) borders and monochrome `#64748b` icons — zero pastel or rainbow KPI tiles.
- Strict maximum of 4 KPI cards in a single row per page.
- Strict One-Accent Rule: every primary CTA is Brand Sky (`#0284c7`); every secondary action is a crisp white outline button (`#ffffff` with `#e2e8f0` border) — never black, emerald, or multi-colored buttons.
- Zero Filler Text: top header uses clean page breadcrumbs; pages omit welcome banners, descriptive subtitles, and redundant card footers.
- Tabular numeric alignment (`tabular-nums`) and right-aligned `PKR` currency columns across all ledgers, invoices, and reports.
- Print-ready layouts (`print:hidden` chrome, plain high-contrast paper styling) for receipts and 3-part bank challans.

## Colors

A strict neutral-first palette with one Brand Sky accent (`#0284c7`), monochrome slate icons (`#64748b`), and soft semantic tints reserved strictly for small status badges.

### Primary
- **Brand Sky** (`#0284c7` / `bg-sky-600`): Every primary CTA button, active link, and focus outline.
- **Brand Sky Hover** (`#0369a1` / `hover:bg-sky-700`): Hover state for primary CTA buttons.
- **Brand Sky Indicator** (`#0ea5e9` / `border-sky-500`): Left-edge active indicator bar in the sidebar navigation.

### Semantic (Status Badges Only)
- **Paid / Connected** (`#047857` on `#ecfdf5`): Small status pills for settled invoices and connected gateways.
- **Due / Overdue** (`#e11d48` on `#fff1f2`): Small status pills for unpaid dues, absent flags, and destructive confirmations.
- **Partial / Pending** (`#b45309` on `#fffbeb`): Small status pills for partial payments and pending queue items.

### Neutral
- **App Canvas** (`#f5f7fb`): Background behind all dashboard views.
- **Surface White** (`#ffffff`): Sidebar, top header, KPI cards, panels, modals, and secondary outline buttons.
- **Subtle Surface** (`#f8fafc` / `bg-slate-50`): Active nav fill, light table headers, and table row hover.
- **Ink Strong** (`#0f172a` / `text-slate-900`): Page titles, KPI numbers, and total amounts.
- **Ink Body** (`#1e293b` / `text-slate-800`): Primary table cells, form values, and body copy.
- **Ink Muted** (`#64748b` / `text-slate-500`): Monochrome icons, breadcrumbs, field labels, and table column headers.
- **Card & Control Border** (`#e2e8f0` / `border-slate-200`): `1px` border on KPI cards, inputs, selects, and secondary outline buttons.
- **Hairline Divider** (`#f1f5f9` / `border-slate-100`): Shell borders and table row dividers.

### Named Rules
- **The One-Accent Rule.** Primary CTA buttons are always Brand Sky (`#0284c7`), and secondary buttons are always white with a `1px` `slate-200` border (`#ffffff` + `#e2e8f0`). Never use black (`bg-slate-900`), emerald (`bg-emerald-600`), or multi-colored buttons for actions.
- **The Monochrome KPI Rule.** All KPI cards are neutral white (`#ffffff`) with `1px` `slate-200` borders and monochrome slate icons (`#64748b`). Never use pastel backgrounds or rainbow icon circles.
- **The Four-KPI Cap.** Never place more than 4 KPI cards on a single page, and always lay them out in one horizontal row on desktop (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).
- **The No-Double-Label Rule.** Never display the same fee amount under two names or expose internal keys (e.g. `PREVIOUS_BALANCE`) in visible fee-head lists.

## Typography

**Display & Body Font:** `Geist Sans` (`var(--font-geist-sans), system-ui, sans-serif`)
**Mono / Numeric Font:** `Geist Mono` (`var(--font-geist-mono), ui-monospace, monospace`)

**Character:** Clean, neutral geometric sans-serif paired with tabular numerals for effortless scanning of student rolls, dates, receipt numbers, and `PKR` amounts.

### Hierarchy
- **Display / KPI Number** (`700`, `1.875rem` / `text-3xl`, `line-height: 1.2`, `tabular-nums`): KPI card totals and summary figures.
- **Headline / Page Title** (`600`, `1.5rem` / `text-2xl`, `tracking-tight`): Page title at the top of each view (no subtitle underneath).
- **Title / Section** (`600`, `1rem` / `text-base`, `line-height: 1.4`): Panel headers and form group titles.
- **Body** (`400`, `0.875rem` / `text-sm`, `line-height: 1.5`): Table cells, form controls, and data values.
- **Label / Table Header** (`500`, `0.75rem` / `text-xs`, `text-slate-500`): Form labels, table column headers, breadcrumbs, and status pills.

### Named Rules
- **The Zero-Filler-Text Rule.** Never render welcome banners, duplicate app names in the top bar, descriptive page subtitles under headings, or redundant card footers (`See details` / explanatory paragraphs). Use clean page breadcrumbs in the top header instead.
- **The Tabular PKR Rule.** All tables and financial figures use `font-variant-numeric: tabular-nums`. Currency values always format as `PKR` with thousand separators (e.g. `PKR 2,500`) and right-align in table columns.

## Layout

- **App Shell:** Fixed-height viewport (`h-dvh`) with a collapsible white left sidebar (`w-64`), a white top header (`h-14 sm:h-16`) showing route breadcrumbs on the left and school mark + account menu on the right, and a scrollable `#f5f7fb` main canvas.
- **List & Module Pages (Standard Pattern):**
  1. **Header Row:** Clean page title on the left + right-aligned action buttons (Brand Sky primary CTA + white outline secondary actions). No descriptive subtitle.
  2. **Optional KPI Row:** At most 4 neutral white KPI cards in a single row (`lg:grid-cols-4`).
  3. **Filter Bar:** A single compact horizontal filter/search bar (`bg-white border border-slate-200 rounded-2xl p-3`).
  4. **Data Table:** One high-contrast white table panel (`bg-white border border-slate-200 rounded-2xl`) with light `bg-slate-50` headers and right-aligned `tabular-nums` `PKR` columns.
- **Collect Fees POS:** Two-column workspace with student search and open bills on the left, and a sticky payment summary panel on the right.
- **Print Views:** Shell chrome (`Header`, `Sidebar`, overlays) is hidden via `print:hidden`; receipts and 3-part bank challans render in plain high-contrast black-on-white with zero screen gradients.

## Elevation & Depth

Surfaces are **flat-by-default** and rely on crisp `#ffffff` cards against the `#f5f7fb` canvas with `1px` `slate-200` (`#e2e8f0`) borders.

- **Resting Card / Panel:** `border border-slate-200 shadow-2xs` (or `shadow-sm` on floating popovers/dropdowns).
- **Prohibitions:** No heavy drop shadows, no glassmorphism (`backdrop-blur`), and no colored gradient cards on operational screens.

## Shapes

- **Cards, Panels, Tables:** `rounded-2xl` (`16px`).
- **Inputs, Selects, Buttons:** `rounded-xl` (`12px`).
- **Status Badges & Avatars:** `rounded-full` (`9999px`) or `rounded-lg` (`8px`) for compact inline pills.

## Components

### Buttons
- **Shape:** `rounded-xl` (`12px`), `h-10` or `h-11`, `cursor-pointer`, visible `:focus-visible` ring (`2px solid #0284c7`).
- **Primary CTA:** `bg-sky-600 text-white hover:bg-sky-700 font-medium`.
- **Secondary Action:** `bg-white border border-slate-200 text-slate-700 hover:bg-slate-50 font-medium`.
- **Destructive:** `bg-white border border-rose-200 text-rose-600 hover:bg-rose-50` (with confirmation before void/cancel/delete).

### KPI Cards
- **Count:** Maximum 4 per page, single row (`grid-cols-1 sm:grid-cols-2 lg:grid-cols-4`).
- **Style:** `bg-white border border-slate-200 rounded-2xl p-5` — monochrome slate icon (`#64748b`), muted label (`text-xs font-medium text-slate-500`), bold `tabular-nums` value (`text-2xl sm:text-3xl font-bold text-slate-900`). No pastel fills, no colored icon circles, no card footers.

### Inputs / Fields
- **Style:** `h-11` (`44px`), `rounded-xl`, `border border-slate-200`, `bg-white`, `text-sm text-slate-800`.
- **Focus:** `focus:border-sky-500 focus:ring-2 focus:ring-sky-500/15`.
- **Labels:** Placed above inputs in `text-xs font-medium text-slate-600`.

### Tables
- **Header:** Light neutral (`bg-slate-50`), `text-xs font-medium text-slate-500` — never a dark header bar.
- **Rows:** `border-slate-100` dividers, `hover:bg-slate-50`, `tabular-nums`, money right-aligned.

### Navigation
- **Top Header:** Sidebar toggle + clean route breadcrumbs on the left; signed-in school mark, name, and account menu on the right. No welcome message, no duplicate "School SMS" title.
- **Sidebar:** White background (`w-64`), `School SMS` logo lockup at top, icon + label rows, expandable chevron groups. Active item uses `border-l-2 border-sky-500 bg-slate-50 text-slate-900 font-medium`.

## Do's and Don'ts

### Do:
- **Do** use Brand Sky (`#0284c7`) for every primary CTA and white + `slate-200` border for every secondary button.
- **Do** use neutral white KPI cards (`#ffffff`, `1px` `slate-200` border) with monochrome `#64748b` icons, capped at 4 per row.
- **Do** show clean route breadcrumbs in the top header and omit page subtitles, welcome banners, and card footers.
- **Do** right-align all `PKR` amounts with `tabular-nums` in tables and POS summaries.
- **Do** keep print layouts for receipts and 3-part bank challans plain, high-contrast, and free of screen gradients.

### Don't:
- **Don't** use pastel/rainbow KPI icon circles, black buttons, emerald CTA buttons, or multi-colored action bars.
- **Don't** add welcome banners, duplicate app names in the top header, descriptive subtitles under page titles, or redundant card footers.
- **Don't** use a dark sidebar or dark table header bars.
- **Don't** put more than 4 KPI cards on a page.
- **Don't** put gradient banners or decorative shadows onto printed receipts or challans.
