---
name: "Rehman Executive Ledger"
description: "Luxury VIP enterprise ERP design system combining deep navy, obsidian black, brushed gold, crisp white, and light grey surfaces for high-trust financial and inventory operations."
---

## Overview

**Rehman Executive Ledger** is a luxury VIP enterprise ERP design system crafted for **REHMAN INVENTORY PRO**, led by Abdul Rehman in Lahore, Pakistan. Built for high-stakes inventory control, multi-warehouse oversight, and real-time PKR financial reporting, the interface balances authoritative executive presence with effortless daily scannability.

- **Brand Personality:** Authoritative, bespoke, disciplined, and financially precise.
- **Target Audience:** Business owners, finance directors, and operations managers who expect Swiss-watch clarity rather than cluttered consumer SaaS templates.
- **Design Style:** **Executive Corporate / Modern Luxury**. A deep navy-and-obsidian navigation rail anchors the workspace, while the operational canvas uses crisp white elevated cards over cool light-grey surfaces, punctuated sparingly by brushed gold (`#D4AF37`) for VIP status, active indicators, and key financial highlights.

## Colors

The palette pairs deep midnight navy and obsidian black with brushed gold accents, pure white cards, and light grey workspace canvases. Semantic status colors (emerald green, amber, crimson) are reserved strictly for operational states such as profit growth, low-stock warnings, and negative variance.

- **Primary (Midnight Navy):** Anchors the sidebar, primary actions, and table headers.
- **Gold Accent:** Used with restraint for active navigation indicators, VIP badges, executive highlights, and chart focus states.
- **Surfaces:** Cool light-grey canvas (`#F4F6F9`) with pure white (`#FFFFFF`) elevated cards and crisp hairline borders (`#E2E6EE`).

```yaml
colors:
  brand-navy: "#0F1D3A"
  brand-navy-deep: "#091226"
  brand-obsidian: "#111318"
  brand-gold: "#D4AF37"
  brand-gold-soft: "#FFF4D6"
  brand-gold-dark: "#755B00"
  canvas-grey: "#F4F6F9"
  card-white: "#FFFFFF"
  border-subtle: "#E2E6EE"
  light:
    primary: "#0F1D3A"
    on-primary: "#FFFFFF"
    primary-container: "#D9E2FF"
    on-primary-container: "#0C1B38"
    secondary: "#755B00"
    on-secondary: "#FFFFFF"
    secondary-container: "#FFEFCE"
    on-secondary-container: "#241A00"
    tertiary: "#23304E"
    on-tertiary: "#FFFFFF"
    background: "#F4F6F9"
    on-background: "#0B1C30"
    surface: "#FFFFFF"
    surface-dim: "#E8ECF2"
    surface-bright: "#FFFFFF"
    surface-container-lowest: "#FFFFFF"
    surface-container-low: "#F8FAFC"
    surface-container: "#F1F4F9"
    surface-container-high: "#E5EAF2"
    surface-container-highest: "#DCE2EC"
    on-surface: "#0F172A"
    on-surface-variant: "#475569"
    outline: "#64748B"
    outline-variant: "#E2E6EE"
    success: "#006D30"
    on-success: "#FFFFFF"
    success-container: "#DCFCE7"
    on-success-container: "#00210A"
    warning: "#9B4500"
    on-warning: "#FFFFFF"
    warning-container: "#FEF3C7"
    on-warning-container: "#331200"
    error: "#BA1A1A"
    on-error: "#FFFFFF"
    error-container: "#FEE2E2"
    on-error-container: "#410002"
  dark:
    primary: "#B9C6EB"
    on-primary: "#0C1B38"
    primary-container: "#0F1D3A"
    on-primary-container: "#D9E2FF"
    secondary: "#ECC246"
    on-secondary: "#241A00"
    secondary-container: "#584400"
    on-secondary-container: "#FFE08E"
    tertiary: "#9EABCF"
    on-tertiary: "#0C1B38"
    background: "#091226"
    on-background: "#F1F5F9"
    surface: "#0F1D3A"
    surface-dim: "#091226"
    surface-bright: "#1E2D4D"
    surface-container-lowest: "#070E1E"
    surface-container-low: "#0F1D3A"
    surface-container: "#162647"
    surface-container-high: "#1E3056"
    surface-container-highest: "#273B66"
    on-surface: "#F8FAFC"
    on-surface-variant: "#CBD5E1"
    outline: "#94A3B8"
    outline-variant: "#283757"
    success: "#79DB8D"
    on-success: "#003916"
    success-container: "#005323"
    on-success-container: "#95F8A7"
    warning: "#FFB68E"
    on-warning: "#532200"
    warning-container: "#763300"
    on-warning-container: "#FFDBCA"
    error: "#FFB4AB"
    on-error: "#690005"
    error-container: "#93000A"
    on-error-container: "#FFDAD6"
```

## Typography

A disciplined three-family technical pairing: **Red Hat Text** for executive headlines and KPI figures, **Instrument Sans** for crisp UI labels, navigation, and body copy, and **Source Code Pro** for transaction IDs, SKU codes, and tabular PKR financial figures. All numeric KPIs, currency amounts, and table columns must use `tabular-nums` for vertical alignment.

```yaml
typography:
  display-lg:
    fontFamily: "Red Hat Text"
    fontSize: 36px
    fontWeight: 700
    lineHeight: 42px
    letterSpacing: -0.5px
  display-lg-mobile:
    fontFamily: "Red Hat Text"
    fontSize: 28px
    fontWeight: 700
    lineHeight: 34px
    letterSpacing: -0.25px
  headline-lg:
    fontFamily: "Red Hat Text"
    fontSize: 24px
    fontWeight: 700
    lineHeight: 30px
    letterSpacing: -0.25px
  headline-md:
    fontFamily: "Red Hat Text"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 26px
    letterSpacing: -0.15px
  headline-sm:
    fontFamily: "Red Hat Text"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 22px
    letterSpacing: 0px
  title-md:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 600
    lineHeight: 20px
    letterSpacing: 0px
  body-lg:
    fontFamily: "Instrument Sans"
    fontSize: 15px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  body-md:
    fontFamily: "Instrument Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 20px
    letterSpacing: 0px
  body-sm:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 400
    lineHeight: 16px
    letterSpacing: 0.1px
  label-lg:
    fontFamily: "Instrument Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 0.2px
  label-md:
    fontFamily: "Instrument Sans"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0.25px
  label-sm:
    fontFamily: "Instrument Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 14px
    letterSpacing: 0.4px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 18px
    letterSpacing: 0px
  mono-sm:
    fontFamily: "Source Code Pro"
    fontSize: 12px
    fontWeight: 500
    lineHeight: 16px
    letterSpacing: 0px
```

## Layout & Spacing

The desktop-first ERP shell uses a fixed-width `260px` dark navy sidebar paired with a fluid main workspace (`max-w-[1600px]`) over a light-grey canvas. On tablet and mobile viewports (`< 1024px`), the sidebar collapses into a slide-over drawer triggered from the top navigation bar, and multi-column KPI and chart grids reflow cleanly to 2-column and 1-column stacks. All spacing adheres to a strict `4px` base unit (`8px` primary rhythm).

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section: 32px
  page-margin: 24px
```

## Elevation & Depth

Hierarchy is established through **tonal separation and whisper-quiet ambient shadows** rather than heavy drop shadows or thick borders. Cards sit on `#FFFFFF` over the `#F4F6F9` canvas with a `1px` hairline border (`#E2E6EE`) and a subtle diffused shadow (`0 1px 3px rgba(15, 23, 42, 0.04), 0 8px 24px rgba(15, 23, 42, 0.04)`). Interactive cards elevate slightly on hover without shifting layout.

## Shapes

Smooth, architectural rounded corners balance enterprise authority with modern refinement: `12px` (`md`) for standard KPI and chart cards, `16px` (`lg`) for featured containers and panels, `8px` (`DEFAULT`) for buttons, inputs, and sidebar nav items, and `9999px` (`full`) for status pills and avatars.

```yaml
rounded:
  sm: 6px
  DEFAULT: 8px
  md: 12px
  lg: 16px
  xl: 20px
  full: 9999px
```

## Motion & Micro-interaction

Motion is crisp, immediate, and restrained. Hover and active transitions complete within `150ms`, while drawer and panel entrances use a decelerated `240ms` curve. No decorative looping animations are permitted.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 240ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
  surface-exit:
    duration: 150ms
    delay: 0ms
    timingFunction: cubic-bezier(0.3, 0, 1, 1)
```

## Voice & Content Strategy

- **Tone of Voice:** Executive, concise, and factual. Avoid marketing fluff or casual phrasing.
- **Capitalisation:** Title Case for navigation items, card headings, and column headers; Sentence case for helper text and alerts.
- **Currency & Numbers:** Always format monetary values in Pakistani Rupees with `PKR` prefix and comma-separated thousands (e.g., `PKR 4,850,000` or `PKR 142,500`), using `tabular-nums`.
- **Dates:** Use crisp `DD MMM YYYY` format (e.g., `16 Dec 2026`).

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Badge** → `@components/badge.html` — `badge-numeric`, `badge-dot`
- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
