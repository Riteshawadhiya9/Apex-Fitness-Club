---
name: "Apex Fitness Club"
description: "Ultra-luxury dark-mode architectural design system for Apex Fitness Club, pairing deep obsidian surfaces and brushed champagne gold accents with editorial Cinzel display typography."
---

## Overview

Apex Fitness Club embodies quiet architectural luxury, disciplined strength, and private sanctuary. The interface draws directly from dark monolithic stone interiors lit by warm linear LED coves: deep obsidian grounds, matte charcoal surfaces, razor-thin champagne gold hairlines, and generous negative space. Every screen feels like an invitation to a private members-only club—restrained, deliberate, and tactile.

## Colors

The palette anchors on deep obsidian black (`#0A0A0A`) and dark matte charcoal (`#141416`), illuminated by brushed champagne gold (`#C5A059`) and warm linear LED amber (`#E5C17B`). Crisp off-white (`#F5F5F7`) carries primary editorial and data copy, while muted silver-gray (`#8E8E93`) handles secondary metadata.

- **Obsidian Black (`obsidian-black`)**: Primary canvas ground (`#0A0A0A`).
- **Matte Charcoal (`matte-charcoal`)**: Card and panel surface (`#141416`).
- **Elevated Charcoal (`elevated-charcoal`)**: Nested surfaces, table headers, and hover states (`#1B1B1D`).
- **Champagne Gold (`champagne-gold`)**: Primary CTA fills, active borders, and luxury highlights (`#C5A059`), paired with `on-champagne-gold` (`#0A0A0A`) for high-contrast button text.
- **Warm Amber Glow (`warm-amber-glow`)**: Linear LED ambient accents and active tier highlights (`#E5C17B`).
- **Crisp White (`crisp-white`)**: Primary headings and body text (`#F5F5F7`).
- **Silver Gray (`silver-gray`)**: Secondary labels, captions, and muted metadata (`#8E8E93`).

```yaml
colors:
  obsidian-black: "#0A0A0A"
  matte-charcoal: "#141416"
  elevated-charcoal: "#1B1B1D"
  charcoal-border: "#303032"
  champagne-gold: "#C5A059"
  on-champagne-gold: "#0A0A0A"
  warm-amber-glow: "#E5C17B"
  gold-muted: "#412D00"
  gold-tint: "#261900"
  crisp-white: "#F5F5F7"
  silver-gray: "#8E8E93"
  success: "#4ADE80"
  on-success: "#0A0A0A"
  error: "#FF5449"
  on-error: "#0A0A0A"
```

## Typography

High-contrast editorial **Cinzel** headlines with wide architectural tracking pair with clean, geometric **Plus Jakarta Sans** body copy and **Source Code Pro** monospace for Razorpay payment IDs, dates, and tabular metrics. Every currency value, metric, and table figure uses `tabular-nums`.

```yaml
typography:
  display-xl:
    fontFamily: "Cinzel"
    fontSize: 64px
    fontWeight: 600
    lineHeight: 72px
    letterSpacing: 3.2px
  display-xl-mobile:
    fontFamily: "Cinzel"
    fontSize: 32px
    fontWeight: 600
    lineHeight: 38px
    letterSpacing: 1.6px
  display-lg:
    fontFamily: "Cinzel"
    fontSize: 44px
    fontWeight: 600
    lineHeight: 52px
    letterSpacing: 2.2px
  display-lg-mobile:
    fontFamily: "Cinzel"
    fontSize: 28px
    fontWeight: 600
    lineHeight: 34px
    letterSpacing: 1.4px
  headline-lg:
    fontFamily: "Cinzel"
    fontSize: 32px
    fontWeight: 500
    lineHeight: 40px
    letterSpacing: 1.6px
  headline-md:
    fontFamily: "Cinzel"
    fontSize: 24px
    fontWeight: 500
    lineHeight: 32px
    letterSpacing: 1.2px
  title-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 20px
    fontWeight: 600
    lineHeight: 28px
    letterSpacing: 0.2px
  title-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 600
    lineHeight: 24px
    letterSpacing: 0.1px
  body-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 16px
    fontWeight: 400
    lineHeight: 26px
    letterSpacing: 0px
  body-md:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 14px
    fontWeight: 400
    lineHeight: 22px
    letterSpacing: 0px
  label-lg:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 13px
    fontWeight: 600
    lineHeight: 18px
    letterSpacing: 1.4px
  label-sm:
    fontFamily: "Plus Jakarta Sans"
    fontSize: 11px
    fontWeight: 600
    lineHeight: 16px
    letterSpacing: 1.6px
  mono-md:
    fontFamily: "Source Code Pro"
    fontSize: 13px
    fontWeight: 500
    lineHeight: 20px
    letterSpacing: 0.4px
```

## Layout & Spacing

Desktop screens target a `1440px` architectural frame with a `1280px` max-width content container and generous `64px` to `96px` vertical section breathing room. Grids use a 12-column structure with `24px` gutters on desktop, collapsing cleanly to single-column stacks on smaller viewports. All spacing derives from a `4px`/`8px` base unit.

```yaml
spacing:
  gutter-xs: 4px
  gutter-sm: 8px
  gutter-md: 16px
  gutter-lg: 24px
  gutter-xl: 32px
  section-md: 48px
  section-lg: 80px
  page-margin: 64px
```

## Elevation & Depth

Hierarchy is expressed through tonal stepping (`obsidian-black` `#0A0A0A` → `matte-charcoal` `#141416` → `elevated-charcoal` `#1B1B1D`), ultra-thin `1px` hairline borders (`border-champagne-gold/25` or `border-charcoal-border`), and subtle glassmorphism overlays (`backdrop-blur-md` with translucent charcoal fills) on sticky navigation and hero overlays. Heavy drop shadows are avoided; only the flagship Apex Black VIP card carries a subtle warm gold ambient perimeter glow.

## Shapes

Architectural sharp corners define the physicality of the brand—strictly `2px` (`rounded-sm`) to `4px` (`rounded`) across buttons, cards, inputs, and badges. Circular pills (`rounded-full`) are reserved exclusively for small status indicator dots or progress track ends where appropriate.

```yaml
rounded:
  none: 0px
  sm: 2px
  DEFAULT: 4px
  md: 4px
  lg: 4px
  full: 9999px
```

## Motion & Micro-interaction

Transitions are crisp, weighted, and understated. Interactive controls respond in `150ms` (`ease-out`), while surface reveals and tab transitions settle over `250ms` (`cubic-bezier(0.2, 0, 0, 1)`). Only `transform`, `opacity`, and color/border properties animate.

```yaml
motion:
  state-change:
    duration: 150ms
    delay: 0ms
    timingFunction: ease-out
  surface-enter:
    duration: 250ms
    delay: 0ms
    timingFunction: cubic-bezier(0.2, 0, 0, 1)
```

## Voice & Content Strategy

- **Tone of voice**: Disciplined, architectural, understated luxury. Direct imperatives and quiet confidence; no hype, exclamation marks, or generic fitness clichés.
- **Capitalisation**: Uppercase wide-tracked `Cinzel` for primary hero/section headers and micro-eyebrows; sentence case for body copy and table data.
- **Numbers & Currency**: Indian Rupees formatted with `₹` and Indian comma grouping (`₹4,999`, `₹12,999`, `₹39,999`), all rendered with `tabular-nums`.

## Components

Component implementations live as individual HTML sticker sheet files in
`components/`. Each file contains the canonical, styled HTML components with
`<!-- COMPONENT: name -->` comment markers. Read each file before use.

- **Button** → `@components/button.html` — `button-primary`, `button-icon`, `button-with-icon`
- **Card** → `@components/card.html` — `card-elevated`, `card-action`, `card-interactive`, `card-interactive-2`
- **Input Field** → `@components/input-field.html` — `input-field-text`, `input-field-icon`
- **Table** → `@components/table.html` — `table-standard`, `table-interactive`, `table-selectable`
- **Tabs** → `@components/tabs.html` — `tabs-horizontal`, `tabs-with-icon`
