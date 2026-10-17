---
trigger: always_on
description: "Visual system for every School-SMS screen. Antigravity and other agents follow this when changing any UI. Reference look: soft school dashboard (light sidebar, welcome bar, gradient school banner, pastel stat tiles, white panels)."
---

# School-SMS UI rules

These rules apply to **every screen**: dashboard, students, attendance, classes, exams, employees, fees, reports, messages, and settings. They are not a redesign of one page.

The reference image is a **look**, not a feature list. Do not add modules that this app does not have (vehicles, residents, books, hostel) just because they appear in the sample. Do not copy the sample school name, logo, address, or numbers. Use this school's real profile and live data.

Do not change database schema, fee math, permissions, or API behavior to match the picture.

## 1. App shell (every authenticated page)

* **Left sidebar, white.** Logo lockup at the top (small mark + "School SMS"). Nav rows are icon + label. Groups may expand with a chevron.
* **Active item:** a short blue bar on the left edge, slightly stronger text, very light gray fill. Inactive items stay gray. Do not use a dark sidebar.
* **Top bar:** left side says `Welcome to School SMS`. Right side shows the signed-in school name, a small school mark, a notification bell only if notifications exist, and an account menu with Sign out.
* **Canvas:** page background is a cool off-white (`bg-[#f5f7fb]`). Content has comfortable padding. Cards float on that canvas. They are not stacked edge to edge.

Keep the existing routes. Relabel only the visible words if a plainer school term is clearer. Do not invent a second navigation.

## 2. Color

One calm brand blue for navigation, links, and the main button. Pastel tiles are only for summary numbers.

| Use | Tailwind |
|---|---|
| Page canvas | `bg-[#f5f7fb]` |
| Sidebar, top bar, panels | `bg-white` |
| Active nav | `border-l-2 border-sky-500 bg-slate-50 text-slate-900` |
| Primary button | `bg-sky-600 text-white hover:bg-sky-700` |
| Peach stat | `bg-orange-50` icon `bg-orange-100 text-orange-500` |
| Mint stat | `bg-emerald-50` icon `bg-emerald-100 text-emerald-500` |
| Sky stat | `bg-sky-50` icon `bg-sky-100 text-sky-500` |
| Butter stat | `bg-amber-50` icon `bg-amber-100 text-amber-500` |
| Paid / success text | `text-emerald-700` |
| Due / overdue text | `text-rose-600` |
| Partial | `text-amber-700` |
| Muted labels | `text-slate-500` |
| Body text | `text-slate-800` |

Do not paint the whole app emerald, and do not use a rainbow of saturated blocks. A page gets at most one row of pastel stat tiles.

## 3. Type, radius, shadow

* School or page title: `text-2xl font-semibold tracking-tight`.
* Stat number: `text-3xl font-bold text-slate-900`.
* Section title: `text-base font-semibold`.
* Labels and table headers: `text-xs font-medium text-slate-500`.
* Panels and the school banner: `rounded-2xl`.
* Stat tiles, inputs, buttons: `rounded-xl`.
* Shadow: `shadow-sm` on white panels. No heavy drop shadows, no glass, no blur.
* Borders: `border border-slate-100` or none. Avoid thick gray frames.

Amounts use **PKR** with grouping, for example `PKR 2,500`. Right-align money in tables.

## 4. Dashboard pattern

Use this pattern on the home dashboard and on module home pages that summarize a section.

1. **School banner.** Full width, `rounded-2xl`, gradient `bg-gradient-to-r from-sky-500 via-sky-400 to-amber-200`. Left: school name, established year if the profile has it, then address, email, and phone with small icons. Right: circular school logo when a logo exists. Text on the blue side stays white.
2. **Stat row.** Up to four equal pastel tiles. Each tile has a tinted icon circle, a short label, a large number from real data, and a `See details` text link to the matching list. Skip a tile when the app has no such data.
3. **Main panels.** A wider left panel and a narrower right panel on large screens (`lg:grid-cols-5`, left `col-span-3`, right `col-span-2`). Stack them on smaller screens.
4. **Quiet table** inside the left panel when the data is a list of dates or records (date, opening, collection, expenses, closing — only columns the data actually has).
5. **Chart** on the right only when it answers a real question (pass/fail, collected vs due). Donut with the total in the center and a simple dot legend. If there is no series, use a short list instead of an empty chart.
6. **Small link tiles** under the panels for the next real tasks (`See details`), not for fake modules.
7. **Month control** when the page is period-based: previous / next chevrons and the month name. Default to the current month.

## 5. How other pages use the same system

Do not force every page into the dashboard grid.

* **Lists** (students, dues, defaulters, attendance sheets): shell + page title + one primary action + filters on one line + one white table panel. A single pastel stat row is optional and only for counts that change the user's next step.
* **Forms and settings:** one white panel, grouped fields, labels above inputs, one primary button at the end of the group.
* **Collect fees:** keep the working split. Left side is the student and open bills. Right side is the sticky payment panel. Style both sides as white `rounded-2xl` panels on the off-white canvas. The payment button uses brand blue. Green and rose are for paid and due amounts, not for the whole panel.
* **Print views** (receipt, challan): leave the print layout plain and high contrast. Do not put the gradient banner on paper.

Empty, loading, and error states sit inside the same white panel. Say what is missing and the one next action. Do not invent totals.

## 6. Tables, forms, actions

* Table header is light, not a dark bar. Row dividers are `border-slate-100`. Hover is `hover:bg-slate-50`.
* Status badges are small and tinted: paid mint, partial butter, unpaid rose, cancelled slate.
* One primary button per task area. Secondary actions are white with a light border, or text links.
* `See details` is a text link with a chevron, not a filled button.
* Every clickable control has `cursor-pointer` and a visible focus ring.
* Confirm void, cancel, and delete.
* Do not leave a control that looks active and does nothing.

## 7. Fee screens — behavior that stays

Visual updates must keep these rules:

* Do not show the same amount twice under two names.
* Do not list internal keys such as `PREVIOUS_BALANCE` as a normal fee head.
* Collect fees: student search first, amount due vs amount received vs remainder visible, `[Fill exact]` when bills are selected.
* Cheque number and cashier notes stay secondary until needed.
* Fee routes stay: Overview, Collect, Generate, Dues, Defaulters, Ledger, Reports, Fee rates.

## 8. While editing

* The user will not name the file. Use the page map in the project rules, edit that screen, and stop.
* Change the look. Leave the data flow alone.
* Reuse the banner, stat tile, and panel styles from these rules.
* Do not open a browser, start the dev server, or restyle other pages in the same turn. Do that only when the user asks to check it or says "all pages".
