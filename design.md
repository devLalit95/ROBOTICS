# Design System — Smart Scholarship Eligibility Assistant

Version 1.0 · Single source of truth for frontend visual design.

This document defines the visual language, tokens, components, and page-level UI rules for the Smart Scholarship Eligibility Assistant (React + Vite, Material UI + Tailwind, Spring Boot / FastAPI / RAG backend). It is written so a developer or an AI coding agent can implement the frontend consistently without making independent visual design decisions.

---

## 1. Design Philosophy

The product sits at the intersection of **education, government-adjacent public service, and AI**. Every design decision is filtered through these principles:

| Principle | What it means in the UI |
|---|---|
| **Clarity over decoration** | No element exists purely to look modern. If a gradient, shadow, or animation doesn't communicate state or hierarchy, it is removed. |
| **Information hierarchy** | Every screen has one primary question the user is answering ("Am I eligible?", "What's due?"). Typography, spacing, and color weight point at that answer first. |
| **Trust and transparency** | The product makes consequential claims ("You are eligible," "You are not eligible"). Every such claim is visually paired with *why* — criteria matched/unmatched, source data, confidence. Nothing is asserted without a visible reason. |
| **Explainable AI** | AI-generated content (assistant answers, eligibility reasoning, RAG citations) is never visually indistinguishable from system-verified data. It carries a consistent "AI" marker and, where possible, a source reference. |
| **Accessibility** | WCAG 2.1 AA is a floor, not a goal. Contrast, focus states, and semantic structure are non-negotiable in every component spec below. |
| **Consistency** | One token system, one component library, one icon set. No component invents its own spacing or color. |
| **Progressive disclosure** | Complex data (eligibility rules, audit logs, RPA steps) is summarized first, with a clear affordance to expand. Dashboards default to "what do I need to know," not "everything that exists." |
| **Low cognitive load** | Forms and flows are chunked into single-decision steps. No screen asks the user to hold more than ~5 things in their head at once. |
| **Strong visual hierarchy** | One primary action per screen, rendered as the only filled/primary button visible above the fold. |
| **Human-centered interaction** | Error and empty states speak plainly and offer a next step, never just a status code. |
| **Responsible AI presentation** | The assistant never states eligibility as fact without a rules-engine cross-check; AI-only answers are labeled "AI suggestion," rule-engine-confirmed answers are labeled "Verified." |

---

## 2. Brand Identity

**Product personality:** Professional + intelligent + trustworthy + approachable. Think "a well-run university financial-aid office," not "a startup dashboard."

**Brand keywords:** Clear, Reliable, Guided, Precise, Calm.

**Design tone:** Editorial and structured rather than playful. Confident but never salesy. Copy is plain-language, never marketing-speak ("Check your eligibility," not "Unlock your future").

**Logo treatment:** Wordmark-led (e.g., "Scholar" in Primary-700 + "Assist" in Ink-900, single weight difference, no gradient). Logo mark, if used, is a simple geometric motif (e.g., an open book merged with a checkmark) rendered in a single flat color — never a gradient or 3D render. Minimum clear space equal to the cap-height of the wordmark on all sides.

**Iconography style:** Lucide Icons exclusively (see §32). Outline style, 1.5px stroke, no filled icons except for status dots.

**Illustration style:** Minimal geometric line illustrations only where they clarify a process (e.g., an empty-state diagram of a document flow). No character illustrations, no "AI robot" imagery, no abstract blob shapes.

**Photography/imagery guidelines:** Avoid stock photography entirely. Where imagery is needed (marketing/login screens), use abstract, data-inspired geometric patterns in the brand palette at low opacity — never people-at-laptops stock photos.

**Avoid:**
- Excessive gradients
- Excessive rounded cards (radius > 12px on data containers)
- Neon or saturated accent colors
- Excessive shadows (more than one elevation level visible at once)
- Huge decorative illustrations or hero graphics inside dashboards
- Random/scroll-triggered animations
- Generic "AI robot" or neural-network-mesh imagery

---

## 3. Color System

Palette is deliberately restrained: one deep trust-blue, one muted teal for AI/assist moments, one warm amber reserved for attention states, and a neutral scale that carries most of the UI.

### 3.1 Base palette (hex)

| Token | Hex | Use |
|---|---|---|
| Ink-900 | `#101826` | Primary text, headings |
| Ink-700 | `#33415A` | Secondary text |
| Ink-500 | `#5C6B85` | Muted text, placeholders |
| Slate-200 | `#DEE3EB` | Borders, dividers |
| Slate-100 | `#EEF1F5` | Subtle surfaces, table stripes |
| Cloud-50 | `#F7F8FA` | App background |
| White | `#FFFFFF` | Surface / card background |
| Primary-700 | `#14416B` | Primary actions, links, active nav (hover) |
| Primary-600 | `#1D5787` | Primary actions (default) |
| Primary-100 | `#E3EDF5` | Primary tint (selected rows, badges) |
| Teal-600 | `#2F7A6F` | AI/assistant accents, "Verified" state |
| Teal-100 | `#E1F0EC` | AI/assistant tint backgrounds |
| Amber-600 | `#B4741E` | Warning, attention, deadlines soon |
| Amber-100 | `#F7ECD9` | Warning tint |
| Green-600 | `#2E7D4F` | Success, "Eligible" |
| Green-100 | `#E3F3E9` | Success tint |
| Red-600 | `#C1432E` | Error, "Not eligible," destructive |
| Red-100 | `#FAE7E3` | Error tint |
| Blue-600 | `#2A72B5` | Informational |
| Blue-100 | `#E5EFF8` | Info tint |

### 3.2 Semantic tokens (light theme, default)

```css
:root {
  --color-background: #F7F8FA;
  --color-surface: #FFFFFF;
  --color-surface-elevated: #FFFFFF;
  --color-surface-sunken: #EEF1F5;

  --color-text-primary: #101826;
  --color-text-secondary: #33415A;
  --color-text-muted: #5C6B85;
  --color-text-inverse: #FFFFFF;
  --color-text-link: #1D5787;

  --color-border: #DEE3EB;
  --color-border-strong: #C3CBD9;

  --color-primary: #1D5787;
  --color-primary-hover: #14416B;
  --color-primary-active: #0F3557;
  --color-primary-tint: #E3EDF5;
  --color-primary-disabled: #A9C0D4;

  --color-ai: #2F7A6F;
  --color-ai-tint: #E1F0EC;

  --color-success: #2E7D4F;
  --color-success-tint: #E3F3E9;
  --color-warning: #B4741E;
  --color-warning-tint: #F7ECD9;
  --color-error: #C1432E;
  --color-error-tint: #FAE7E3;
  --color-info: #2A72B5;
  --color-info-tint: #E5EFF8;

  --color-focus-ring: #1D5787;
  --color-overlay: rgba(16, 24, 38, 0.48);
}
```

### 3.3 Dark theme

```css
[data-theme="dark"] {
  --color-background: #0D1420;
  --color-surface: #131C2B;
  --color-surface-elevated: #1A2438;
  --color-surface-sunken: #0A0F19;

  --color-text-primary: #EEF1F5;
  --color-text-secondary: #C3CBD9;
  --color-text-muted: #8592A8;
  --color-text-link: #6FA8D6;

  --color-border: #263148;
  --color-border-strong: #384765;

  --color-primary: #4A87B8;
  --color-primary-hover: #6FA8D6;
  --color-primary-active: #3A6E9C;
  --color-primary-tint: #1B2C3E;
  --color-primary-disabled: #2C3D52;

  --color-ai: #57B3A3;
  --color-ai-tint: #16302C;

  --color-success: #52B884;
  --color-success-tint: #16301F;
  --color-warning: #DDA24F;
  --color-warning-tint: #33260F;
  --color-error: #E17E68;
  --color-error-tint: #35180F;
  --color-info: #6FA8D6;
  --color-info-tint: #16283A;

  --color-focus-ring: #6FA8D6;
  --color-overlay: rgba(0, 0, 0, 0.6);
}
```

All text/background pairs above meet WCAG AA (4.5:1 for body text, 3:1 for large text/icons). Never hardcode hex values inside components — always reference the CSS variable.

---

## 4. Typography

**Primary font:** Inter (UI text, all sizes). **Secondary font:** none — one family, weight and size carry hierarchy, per the restraint principle.

```css
:root {
  --font-family-base: 'Inter', -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;

  --font-size-display: 2.5rem;   /* 40px */
  --font-size-h1: 2rem;          /* 32px */
  --font-size-h2: 1.5rem;        /* 24px */
  --font-size-h3: 1.25rem;       /* 20px */
  --font-size-h4: 1.0625rem;     /* 17px */
  --font-size-body-lg: 1rem;     /* 16px */
  --font-size-body: 0.9375rem;   /* 15px */
  --font-size-body-sm: 0.8125rem;/* 13px */
  --font-size-caption: 0.75rem;  /* 12px */
  --font-size-label: 0.8125rem;  /* 13px */
  --font-size-button: 0.9375rem; /* 15px */

  --font-weight-regular: 400;
  --font-weight-medium: 500;
  --font-weight-semibold: 600;
  --font-weight-bold: 700;

  --line-height-tight: 1.2;
  --line-height-normal: 1.5;
  --line-height-relaxed: 1.7;

  --letter-spacing-normal: 0;
  --letter-spacing-wide: 0.01em;
}
```

| Style | Size | Weight | Line-height | Use |
|---|---|---|---|---|
| Display | 40px | 700 | 1.2 | Marketing/login hero only |
| H1 | 32px | 700 | 1.2 | Page title |
| H2 | 24px | 600 | 1.25 | Section title |
| H3 | 20px | 600 | 1.3 | Card/panel title |
| H4 | 17px | 600 | 1.35 | Subsection, table group header |
| Body large | 16px | 400 | 1.5 | Lead paragraph, assistant answers |
| Body | 15px | 400 | 1.5 | Default UI text |
| Body small | 13px | 400 | 1.5 | Secondary metadata |
| Caption | 12px | 400 | 1.4 | Timestamps, helper text |
| Label | 13px | 500 | 1.3 | Form labels, table headers (sentence case, not uppercase) |
| Button | 15px | 600 | 1 | Button text |
| Navigation | 14px | 500 | 1.3 | Sidebar/nav items |
| Table text | 14px | 400 | 1.4 | Table cells |
| Helper text | 13px | 400 | 1.4 | Below inputs |
| Error text | 13px | 500 | 1.4 | Validation messages, color: `--color-error` |

Line length target: 60–75 characters for body copy in the assistant panel and content pages.

---

## 5. Spacing System

4px base unit. All margin/padding must use a token — no arbitrary pixel values.

```css
:root {
  --space-1: 4px;
  --space-2: 8px;
  --space-3: 12px;
  --space-4: 16px;
  --space-5: 20px;
  --space-6: 24px;
  --space-8: 32px;
  --space-10: 40px;
  --space-12: 48px;
  --space-16: 64px;
  --space-20: 80px;
  --space-24: 96px;
}
```

| Token | Use |
|---|---|
| `--space-1` (4px) | Icon-to-label gap, tight inline spacing |
| `--space-2` (8px) | Between related inline elements (badge + text) |
| `--space-3` (12px) | Input internal padding, compact list item padding |
| `--space-4` (16px) | Default card padding, gap between form fields |
| `--space-5` (20px) | Gap between related components in a group |
| `--space-6` (24px) | Card padding on larger cards, gap between cards in a grid |
| `--space-8` (32px) | Section internal padding |
| `--space-10` (40px) | Gap between major page sections |
| `--space-12` (48px) | Page top padding on desktop |
| `--space-16`–`--space-24` | Marketing/login page only |

---

## 6. Layout System

```css
:root {
  --container-max-width: 1280px;
  --container-padding-desktop: 32px;
  --container-padding-tablet: 24px;
  --container-padding-mobile: 16px;
  --sidebar-width: 264px;
  --sidebar-width-collapsed: 72px;
  --topbar-height: 64px;
}
```

**Breakpoints:**

| Name | Range |
|---|---|
| Mobile | < 640px |
| Tablet | 640–1023px |
| Laptop | 1024–1279px |
| Desktop | 1280–1535px |
| Large desktop | ≥ 1536px |

**Behavior:**
- **Desktop/Laptop:** Persistent left sidebar (`--sidebar-width`) + top bar + content area capped at `--container-max-width`, centered with `--container-padding-desktop` gutters.
- **Tablet:** Sidebar collapses to icon-only rail (`--sidebar-width-collapsed`); expands as an overlay on tap.
- **Mobile:** Sidebar becomes a slide-in drawer triggered from the top bar; top bar is persistent and shows page title + hamburger + notification icon only.
- **Grid:** 12-column grid on desktop/laptop (24px gutter), 8-column on tablet (20px gutter), 4-column on mobile (16px gutter).
- Data-dense pages (admin tables) do not center-cap at 1280px — they use full available width up to 1536px so tables stay legible.

---

## 7. Global CSS

```css
*, *::before, *::after { box-sizing: border-box; }
html { -webkit-text-size-adjust: 100%; scroll-behavior: smooth; }
body {
  margin: 0;
  font-family: var(--font-family-base);
  font-size: var(--font-size-body);
  color: var(--color-text-primary);
  background: var(--color-background);
  line-height: var(--line-height-normal);
}
a { color: var(--color-text-link); text-decoration: none; }
a:hover { text-decoration: underline; }
button { font-family: inherit; cursor: pointer; }
img, svg { max-width: 100%; display: block; }
::selection { background: var(--color-primary-tint); color: var(--color-primary-active); }

/* Scrollbars */
::-webkit-scrollbar { width: 10px; height: 10px; }
::-webkit-scrollbar-track { background: transparent; }
::-webkit-scrollbar-thumb { background: var(--color-border-strong); border-radius: 999px; }

/* Focus */
:focus-visible {
  outline: 2px solid var(--color-focus-ring);
  outline-offset: 2px;
}

/* Disabled */
[disabled], .is-disabled {
  opacity: 0.5;
  cursor: not-allowed;
}

@media (prefers-reduced-motion: reduce) {
  *, *::before, *::after { animation-duration: 0.01ms !important; transition-duration: 0.01ms !important; }
}
```

**What is globally styled:** resets, typography defaults, focus rings, scrollbars, selection color. **What is never globally styled:** component-specific radius/shadow/padding — those live only in the component's own class (see §12–14) so overrides never leak.

---

## 8. Border Radius System

```css
:root {
  --radius-sm: 4px;   /* inputs, small buttons, badges */
  --radius-md: 8px;   /* cards, buttons, modals */
  --radius-lg: 12px;  /* large panels, image containers */
  --radius-xl: 16px;  /* rare — full-bleed hero panels only */
  --radius-pill: 999px; /* pills, avatars, status dots, chip components */
}
```

Rule: one radius per component type, applied consistently everywhere. Cards and modals always `--radius-md`. Never mix `--radius-lg` and `--radius-sm` within the same visual group.

---

## 9. Shadow System

```css
:root {
  --shadow-sm: 0 1px 2px rgba(16, 24, 38, 0.06);
  --shadow-md: 0 4px 12px rgba(16, 24, 38, 0.08);
  --shadow-lg: 0 12px 32px rgba(16, 24, 38, 0.12);
}
```

- `--shadow-sm`: default resting state for cards on the dashboard — barely perceptible, mainly a border reinforcement.
- `--shadow-md`: dropdowns, popovers, hover state on interactive cards.
- `--shadow-lg`: modals, drawers only.
- Default preference is a `1px solid var(--color-border)` instead of a shadow wherever a border alone communicates separation (tables, list rows). Shadows are reserved for elements that float above the layout (modal, dropdown, toast).

---

## 10. Button Design System

**Variants:** Primary, Secondary, Outline, Ghost, Destructive, Success, Link, Icon button.

| Variant | Background | Text | Border |
|---|---|---|---|
| Primary | `--color-primary` | white | none |
| Secondary | `--color-surface-sunken` | `--color-text-primary` | none |
| Outline | transparent | `--color-primary` | 1px `--color-primary` |
| Ghost | transparent | `--color-text-secondary` | none |
| Destructive | `--color-error` | white | none |
| Success | `--color-success` | white | none |
| Link | transparent | `--color-text-link` | none, underline on hover |
| Icon button | transparent | `--color-text-secondary` | none, circular hit area |

**Sizes:**

| Size | Height | Padding (H) | Font |
|---|---|---|---|
| Small | 32px | 12px | 13px / 600 |
| Medium | 40px | 16px | 15px / 600 |
| Large | 48px | 20px | 16px / 600 |

**Shared spec:** `--radius-md`, icon-to-label gap `--space-2`, transition `all 120ms ease`.

```css
.btn-primary {
  background: var(--color-primary);
  color: var(--color-text-inverse);
  height: 40px;
  padding: 0 16px;
  border-radius: var(--radius-md);
  font-weight: var(--font-weight-semibold);
  border: none;
  transition: background 120ms ease;
}
.btn-primary:hover { background: var(--color-primary-hover); }
.btn-primary:active { background: var(--color-primary-active); }
.btn-primary:focus-visible { outline: 2px solid var(--color-focus-ring); outline-offset: 2px; }
.btn-primary[disabled] { background: var(--color-primary-disabled); cursor: not-allowed; }
.btn-primary.is-loading { color: transparent; position: relative; }
.btn-primary.is-loading::after {
  content: ""; position: absolute; width: 16px; height: 16px;
  border: 2px solid rgba(255,255,255,0.5); border-top-color: #fff;
  border-radius: 50%; animation: spin 600ms linear infinite;
}
@keyframes spin { to { transform: rotate(360deg); } }
```

Loading state disables the button (`pointer-events: none`), keeps its width fixed (no layout shift), and shows a spinner in place of the label. Icon buttons use a minimum 40×40px hit area regardless of icon size (accessibility touch target).

---

## 11. Form Design System

**Inputs covered:** text, number, email, password, select, multi-select, checkbox, radio, switch, date picker, file upload, search, textarea.

**Shared rules:**
- **Label placement:** always above the field, `--font-size-label`, `--font-weight-medium`, `--space-2` gap below.
- **Placeholder:** `--color-text-muted`, never used as a substitute for a label.
- **Helper text:** below field, `--font-size-caption`, `--color-text-muted`.
- **Error message:** replaces helper text, `--color-error`, prefixed with a small alert icon, field border switches to `--color-error`.
- **Required indicator:** a red asterisk directly after the label text (`<span aria-hidden="true">*</span>` + `aria-required="true"` on the field).
- **Focus:** 2px `--color-focus-ring` outline + border color `--color-primary`.
- **Disabled:** background `--color-surface-sunken`, text `--color-text-muted`, no hover affordance.
- **Read-only:** same as default but background `--color-surface-sunken`, cursor `default`, no focus ring.

```css
.input {
  height: 40px;
  padding: 0 var(--space-3);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-sm);
  background: var(--color-surface);
  font-size: var(--font-size-body);
  color: var(--color-text-primary);
  transition: border-color 120ms ease;
}
.input:focus { border-color: var(--color-primary); }
.input.is-error { border-color: var(--color-error); }
textarea.input { height: auto; min-height: 96px; padding: var(--space-3); }
```

- **Select / multi-select:** same visual shell as `.input`, chevron-down icon fixed right (16px, `--color-text-muted`). Multi-select renders chosen values as removable pill chips (`--radius-pill`, `--color-primary-tint` background) inside the field once 1+ selected.
- **Checkbox/Radio:** 18×18px, `--radius-sm` (checkbox) / circular (radio), border `--color-border-strong`, checked state fills `--color-primary` with a white check/dot.
- **Switch:** 40×22px track, `--color-border-strong` off / `--color-primary` on, 18px thumb, 150ms ease transition.
- **Date picker:** text input with calendar icon trigger; popover calendar uses `--shadow-md`, selected day filled `--color-primary`, today outlined.
- **File upload:** dashed 1px `--color-border-strong` drop zone, `--radius-md`, centered upload icon + "Click to upload or drag and drop" + accepted formats/size in caption text. On file added, converts to a row: filename, size, remove icon.
- **Search input:** leading magnifier icon, no visible border until focused (sits on `--color-surface-sunken`), clear (×) icon appears once text is entered.

All form controls must have a programmatically associated `<label for>`, and error states set `aria-invalid="true"` plus `aria-describedby` pointing at the error message id.

---

## 12. Card System

Default card:

```css
.card {
  background: var(--color-surface);
  border: 1px solid var(--color-border);
  border-radius: var(--radius-md);
  padding: var(--space-6);
  box-shadow: var(--shadow-sm);
}
.card--interactive:hover { box-shadow: var(--shadow-md); border-color: var(--color-border-strong); }
```

**Variants:**
- **Standard card:** static content container (profile summary, stat block).
- **Interactive card:** clickable (ScholarshipCard) — hover elevates to `--shadow-md`, cursor pointer, focus-visible ring on the whole card.
- **Compact card:** `--space-4` padding, used inside grids with 4+ columns.
- **Stat card:** large number (H2, `--font-weight-bold`) + label (caption, muted) + optional trend indicator (small colored arrow + %).

Cards never nest cards. A card containing a list uses `--space-4` between list rows and a `1px --color-border` divider, not individual sub-cards.

---

## 13. Table System

- Header row: `--color-surface-sunken` background, `--font-weight-medium` label-case text (not uppercase), 44px height.
- Body rows: 48px height, `1px solid --color-border` bottom divider, hover state `--color-surface-sunken`.
- Zebra striping is **not** used — hover + dividers are sufficient and less visually noisy.
- Numeric columns right-aligned; text columns left-aligned; status columns centered with a `StatusBadge`.
- Row actions (edit/delete/view) appear as icon buttons, right-aligned, visible on hover on desktop / always visible on touch devices.
- Sticky header on scroll for tables > 10 rows.
- Pagination: bottom-right, "Rows per page" selector bottom-left, `--font-size-body-sm`.

**Mobile:** tables convert to stacked cards — each row becomes a card with `label: value` pairs, per §29.

---

## 14. Modal & Drawer System

- **Modal:** centered, max-width 480px (small)/640px (medium)/800px (large), `--radius-md`, `--shadow-lg`, `--color-overlay` backdrop, close (×) icon top-right, footer actions right-aligned (secondary button left of primary).
- **Drawer:** slides from the right, full height, width 400px (desktop) / 100% (mobile), used for detail views (e.g., Application Details from a table row) so the underlying list context is preserved.
- Both trap focus, restore focus to the trigger element on close, and close on `Escape` + overlay click (except destructive-confirmation modals, which require an explicit action).

---

## 15. Navigation

- **Sidebar (desktop):** logo top, primary nav items (icon + label, `--font-size` Navigation), active item gets `--color-primary-tint` background + `--color-primary` text + a 3px left border in `--color-primary`. Grouped sections separated by a caption-style group label and `--space-6` gap.
- **Top bar:** page title (H3) left, global search center/left, notification bell + user avatar menu right. Height `--topbar-height`.
- **Breadcrumbs:** used on nested admin pages only (e.g., Scholarship Management → Edit Scholarship), `--font-size-body-sm`, `--color-text-muted` with `--color-text-link` on the current-minus-one segment.
- **Tabs:** underline style, active tab `--color-primary` text + 2px bottom border, inactive `--color-text-secondary`.

---

## 16. Badges, Chips, and Status Indicators

`StatusBadge` — pill (`--radius-pill`), `--space-1` vertical / `--space-3` horizontal padding, `--font-size-caption` `--font-weight-medium`, paired dot:

| Status | Background | Text/Dot |
|---|---|---|
| Eligible / Approved / Success | `--color-success-tint` | `--color-success` |
| Not eligible / Rejected | `--color-error-tint` | `--color-error` |
| Pending / In review | `--color-warning-tint` | `--color-warning` |
| Draft / Info | `--color-info-tint` | `--color-info` |
| AI-generated / AI suggestion | `--color-ai-tint` | `--color-ai` |

Status is never communicated by color alone — every badge carries a text label and a dot/icon.

---

## 17. Toasts & Inline Alerts

- **Toast:** bottom-right, `--radius-md`, `--shadow-lg`, auto-dismiss 5s (errors persist until dismissed), icon + message + optional action link.
- **Inline alert (banner):** full-width within its container, left 3px colored border matching semantic tint background, icon + message + optional dismiss.

---

## 18. AI Assistant & RAG-Specific Components

These are the components unique to this product and carry the transparency principle from §1.

- **AIMessage:** assistant chat bubble, left-aligned, `--color-ai-tint` background, `--radius-md`, small "AI" tag (chip, `--color-ai`) top-left of the bubble. Streaming text uses a simple blinking-cursor style, not a shimmer/skeleton.
- **SourceCard:** compact reference chip shown beneath an AIMessage when RAG retrieval was used — document icon + source title + page/section reference, click opens the source document. Always plural-labeled "Sources" when more than one.
- **EligibilityCard:** shows criterion name, required value, user's value, and a match/mismatch icon (`--color-success` check / `--color-error` cross). A confidence or rule-engine "Verified" chip appears top-right when the rule engine (not just the LLM) confirmed the result.
- **ConfidenceIndicator:** used only for AI-only inferences (not rule-verified) — a small 3-segment bar (Low/Medium/High) in muted colors, never implying false precision with a numeric percentage unless the backend truly returns one.
- **WhatIfSimulator controls:** sliders/inputs mirror the profile form fields; changed values are highlighted with a `--color-info-tint` background until the user re-runs the simulation, so it's clear the result is stale.

---

## 19. Empty, Loading, and Error States (Component-Level)

- **Empty state:** centered icon (48px, `--color-text-muted`), H4 message, body-small supporting text, primary action button if applicable. Never just "No data."
- **Loading (skeleton):** gray `--color-surface-sunken` blocks matching the shape of the real content, subtle shimmer (opacity pulse 1.5s ease-in-out infinite), respects `prefers-reduced-motion` (falls back to static skeleton).
- **Loading (spinner):** used only for actions under 2s (button loading, small inline fetches); skeletons are used for full section/page loads.
- **Inline error:** icon + message + "Retry" link/button, same shell as empty state but `--color-error` icon tint.

---

## 20–27. Additional Component Notes (Navigation, Data, Documents, Timeline)

- **DocumentCard:** file-type icon, filename, size/date, status badge (Uploaded/Processing/Verified), action menu (view/download/remove).
- **ApplicationTimeline:** vertical stepper — completed steps filled `--color-success`, current step outlined `--color-primary`, upcoming steps `--color-border-strong`, each with a timestamp and short description.
- **Notifications panel:** grouped by day (Today/Earlier), unread items have a `--color-primary-tint` left accent bar and a bold title.
- **Audit log table:** monospace is *not* used for readability; instead use table system (§13) with an expandable row for the raw JSON diff, rendered in a `--color-surface-sunken` code block with standard body font at `--font-size-body-sm`.

---

## 28. Error & System States

| Case | Treatment |
|---|---|
| 404 | Full-page empty state: "This page doesn't exist" + link back to dashboard. |
| 403 | "You don't have access to this page" + link back / contact admin. |
| 500 | "Something went wrong on our end" + Retry + support reference id. |
| API error (generic) | Inline alert/toast: "We couldn't complete that action. Please try again." |
| AI service unavailable | Banner in the assistant panel: "The AI assistant is temporarily unavailable — you can still browse and search scholarships manually," with rule-based features left fully functional. |
| RAG retrieval failure | AIMessage still answers where possible but shows "No matching source documents were found for this answer" instead of a SourceCard. |
| Database error | Same as generic API error; never expose stack traces or raw error codes to end users. |
| RPA failure | Step-level failure shown directly in the RPA Automation Dashboard timeline (§35.20) with "Retry step" action, not a blocking modal. |
| Invalid document | Inline error on the DocumentCard: reason (format/size/unreadable) + re-upload action. |
| Session expired | Redirect to Login with a preserved-intent banner: "Your session expired — please sign in again to continue." |

All error copy is written in plain language, states what happened and what the user can do next, and never blames the user.

---

## 29. Responsive Design

Mobile layouts are purpose-designed, not shrunk desktop layouts:

| Component | Desktop | Mobile |
|---|---|---|
| App shell | Sidebar + content | Top bar + slide-in drawer nav |
| Scholarship listing | Multi-column card grid (3–4 cols) | Single-column stacked cards |
| Data tables | Full table | Stacked "label: value" cards per row, with the primary identifier as the card title |
| Dashboard stat row | 4-across stat cards | 2-across grid, or horizontal scroll snap for 5+ stats |
| Modal | Centered box | Full-screen sheet sliding up from bottom |
| Filters panel | Persistent left rail on listing pages | Collapsed behind a "Filters" button opening a bottom sheet |
| Tabs | Horizontal underline tabs | Horizontal scrollable tabs, same style |
| AI Assistant | Side panel alongside content | Full-screen dedicated view, reachable from a persistent nav icon |

---

## 30. Accessibility

- Color contrast: all tokens above meet 4.5:1 (text) / 3:1 (UI components, icons) minimum.
- Full keyboard navigation: every interactive element reachable via `Tab`, logical order matches visual order.
- Visible focus indicator on every focusable element (`:focus-visible` rule, §7) — never `outline: none` without an explicit replacement.
- Semantic HTML first: `<button>`, `<nav>`, `<table>`, `<label>` before reaching for ARIA.
- Accessible labels: icon-only buttons always carry `aria-label`.
- ARIA landmarks (`role="navigation"`, `role="main"`) on the app shell; `aria-live="polite"` region for toasts and streaming AI responses.
- Screen reader support: status badges include visually-hidden text (e.g., "Status: Eligible") alongside the visual dot/color.
- Error identification: `aria-invalid` + `aria-describedby` on all invalid fields (§11).
- Never color-only: every semantic state pairs color with an icon and/or text label.
- Minimum touch target: 40×40px for any tappable control on mobile.
- Reduced motion: all animation/transition rules wrapped or reduced per the `prefers-reduced-motion` block in §7.

---

## 31. Animation System

```css
:root {
  --transition-fast: 120ms ease;
  --transition-normal: 200ms ease;
  --transition-slow: 300ms ease;
}
```

| Use | Transition |
|---|---|
| Button hover/active | fast |
| Input focus border | fast |
| Card hover elevation | fast |
| Modal/drawer open | normal (transform + opacity) |
| Toast enter/exit | normal |
| Dropdown/popover | fast |
| Page transitions | none by default (instant); a `normal` fade only on the AI Assistant panel opening |
| AI response appearance | text streams in as it arrives; no fade/slide wrapper around the bubble itself |
| Skeleton loading | 1.5s opacity pulse, `ease-in-out`, infinite |

Do not animate: page loads, list re-renders on filter/sort, or more than one property change per interaction. All durations respect `prefers-reduced-motion` (§7).

---

## 32. Iconography

**Library:** Lucide Icons, exclusively.

- Default size: 20px (inline with body text), 16px (dense contexts like table rows/badges), 24px (nav/section headers).
- Stroke width: 1.5px throughout — never mix with a 2px or filled variant.
- Placement: leading icon before label text with `--space-2` gap, unless it's a trailing indicator (chevron, external-link).
- Icon buttons: icon centered in a 40×40px (default) or 32×32px (small) hit area, `--radius-md` hover background `--color-surface-sunken`.
- Icons accompany text for any action that changes data (save, delete, upload); icons may appear alone only for universally understood, low-risk actions (close ×, search, chevron) and must still carry `aria-label`.

---

## 33. Illustration and Image Guidelines

- Use illustration only in empty states and onboarding — never as dashboard decoration.
- Style: single-color or two-tone line illustrations built from the same 1.5px stroke language as the icon set.
- Prefer: a simple document/checklist motif for "no scholarships found," a magnifying-glass-over-list motif for "no search results," a calendar motif for "no upcoming deadlines."
- Avoid generic stock photos, students-at-laptops imagery, and literal "AI brain/robot" graphics.
- Any imagery must support a specific task or state — never fill empty space for visual balance alone.

---

## 34. Data Visualization

Charts (admin dashboard: scholarship distribution, applications by status, category distribution, monthly activity, eligibility statistics) use the token palette only — `--color-primary`, `--color-ai`, `--color-success`, `--color-warning`, `--color-error`, `--color-info`, plus Slate-200 gridlines.

- Bar and line charts only for trend/comparison data; a simple horizontal bar list (not a donut) for distribution/category breakdowns, since precise comparison matters more than shape.
- No 3D effects, no drop shadows on chart elements, no decorative gradients inside bars/lines.
- Gridlines: `--color-border`, 1px, horizontal only.
- Tooltips: `--color-surface-elevated` background, `--shadow-md`, `--radius-sm`, body-small text.
- Legends: text label + small square swatch, never color-only.

---

## 35. Page-by-Page Design

For each page: layout, main sections, primary/secondary CTA, and state notes. All pages inherit the app shell (§6, §15) unless marked "standalone."

**1. Login** (standalone) — Centered card (400px) on `--color-background`, logo top, email/password fields, primary CTA "Sign in," secondary link "Create an account." Error state: inline alert above the form for auth failures.

**2. Register** (standalone) — Same shell as Login, adds role context only if applicable (students self-register; admins are provisioned separately — no public admin signup).

**3. Student Dashboard** — Stat row (Eligible matches, Upcoming deadlines, Saved scholarships, Applications in progress) → AI Assistant preview card → Recommended scholarships grid (interactive cards) → Upcoming deadlines list. Primary CTA: "Check eligibility." Empty state (new user): prompt to complete profile first.

**4. Student Profile** — Left: profile summary card (photo, name, program, completion %). Right: tabbed sections (Academic, Financial, Category/Reservation, Documents) as forms (§11). Primary CTA: "Save changes," sticky on scroll on long forms.

**5. Scholarship Listing** — Left filter rail (category, amount, deadline, eligibility status) collapsible on mobile to a bottom sheet. Main area: card grid, each card = title, provider, amount, deadline badge, eligibility badge. Primary CTA per card: "View details." Sort control top-right. Empty state: "No scholarships match your filters" + "Clear filters."

**6. Scholarship Details** — Header (title, provider, amount, deadline) → tabs: Overview / Eligibility Criteria / Required Documents / How to Apply. Sticky sidebar CTA: "Check my eligibility" (primary) / "Save" (outline).

**7. Eligibility Checker** — Stepper form (single question per step where possible) mapped to the scholarship's criteria, progress bar top. Primary CTA: "Check eligibility." Secondary: "Save and continue later."

**8. Eligibility Result** — Large status header (Eligible/Not eligible/Partially eligible — StatusBadge, large size) → EligibilityCard list (§18) showing each criterion matched/unmatched → "Verified by rule engine" chip. Primary CTA (if eligible): "Start application." If not eligible: "See similar scholarships" + explanation of the blocking criteria.

**9. AI Assistant** — Two-panel: chat history (AIMessage components, §18) main, optional right rail showing SourceCards/citations for the active answer. Persistent input bar bottom, "AI can make mistakes — verify eligibility results" caption beneath input.

**10. What-If Simulator** — Left: editable profile-mirroring form (§18 highlight-on-change rule). Right: live-updating EligibilityCard result set. Primary CTA: "Run simulation." Reset link to restore actual profile values.

**11. Documents** — Grid/list of DocumentCards (§20–27) grouped by category (Academic, Identity, Financial, Category certificates). Primary CTA: "Upload document" (opens File upload, §11).

**12. Applications** — Table (§13) of applications: scholarship name, status badge, deadline, last updated. Row click opens Application Details drawer (§14).

**13. Application Details** (drawer or standalone) — ApplicationTimeline (§20–27) top, document checklist, RPA preparation status if applicable, notes/comments section.

**14. Notifications** — Grouped list (Today/Earlier) per §20–27, filter tabs (All/Deadlines/AI/System).

**15. Admin Dashboard** — Stat row (Total scholarships, Active applications, Pending reviews, System health) → charts (§34) → recent activity table.

**16. Student Management** — Table with search + filters (program, year, status), row actions (view, deactivate). Detail view reuses Student Profile layout (read + admin-only edit fields).

**17. Scholarship Management** — Table + "Add scholarship" primary CTA opening a multi-step form modal/drawer (Basic info → Eligibility rules link-out → Documents required → Publish).

**18. Eligibility Rule Management** — Rule builder: condition rows (field / operator / value) with add/remove, grouped by AND/OR logic blocks, plain-language preview sentence generated below the builder ("Student is eligible if Income is less than ₹800,000 AND Category is SC/ST/OBC"). Primary CTA: "Save rule."

**19. Scholarship Document Management** — Table of uploaded guideline documents (for RAG ingestion), status column (Processing/Indexed/Failed), "Upload guideline document" CTA, re-index action per row.

**20. RPA Automation Dashboard** — Timeline/queue view of automation runs (per application), step-by-step status (Started/Filling form/Submitted/Failed), retry action on failed steps, log expand per run.

**21. Audit Logs** — Table (§13) filterable by actor/action/date, expandable rows for diff detail per §20–27.

**22. Settings** — Simple form sections (Account, Notifications, Theme [light/dark], Security) in a single-column card layout, `--space-8` between sections.

**23. 404 Page** (standalone) — Centered empty state per §19, link to Dashboard.

Every page above follows the same empty/loading/error state patterns from §19 and the responsive rules from §29.

---

## 36. Design Tokens (Complete Reference)

```css
:root {
  /* Colors — see §3.2 for full semantic list */
  --color-background: #F7F8FA;
  --color-surface: #FFFFFF;
  --color-primary: #1D5787;
  --color-ai: #2F7A6F;
  --color-success: #2E7D4F;
  --color-warning: #B4741E;
  --color-error: #C1432E;
  --color-info: #2A72B5;

  /* Typography — see §4 */
  --font-family-base: 'Inter', sans-serif;
  --font-size-body: 0.9375rem;

  /* Spacing — see §5 */
  --space-1: 4px; --space-2: 8px; --space-3: 12px; --space-4: 16px;
  --space-5: 20px; --space-6: 24px; --space-8: 32px; --space-10: 40px;
  --space-12: 48px; --space-16: 64px; --space-20: 80px; --space-24: 96px;

  /* Radius — see §8 */
  --radius-sm: 4px; --radius-md: 8px; --radius-lg: 12px; --radius-xl: 16px; --radius-pill: 999px;

  /* Shadows — see §9 */
  --shadow-sm: 0 1px 2px rgba(16, 24, 38, 0.06);
  --shadow-md: 0 4px 12px rgba(16, 24, 38, 0.08);
  --shadow-lg: 0 12px 32px rgba(16, 24, 38, 0.12);

  /* Transitions — see §31 */
  --transition-fast: 120ms ease;
  --transition-normal: 200ms ease;
  --transition-slow: 300ms ease;

  /* Z-index scale */
  --z-dropdown: 1000;
  --z-sticky: 1100;
  --z-drawer: 1200;
  --z-modal: 1300;
  --z-toast: 1400;
  --z-tooltip: 1500;

  /* Layout — see §6 */
  --container-max-width: 1280px;
  --sidebar-width: 264px;
  --sidebar-width-collapsed: 72px;
  --topbar-height: 64px;
}
```

Breakpoint variables (used in JS/CSS-in-JS since CSS custom properties can't drive media queries directly):

```js
export const breakpoints = {
  mobile: 0,
  tablet: 640,
  laptop: 1024,
  desktop: 1280,
  largeDesktop: 1536,
};
```

---

## 37. Component Naming Convention

PascalCase, noun-first, domain-prefixed where ambiguity is possible:

`Navbar`, `Sidebar`, `Button`, `Input`, `Modal`, `Drawer`, `Toast`, `StatusBadge`, `ScholarshipCard`, `EligibilityCard`, `ConfidenceIndicator`, `DocumentCard`, `SourceCard`, `AIMessage`, `ApplicationTimeline`, `RuleBuilder`, `RuleConditionRow`, `WhatIfSimulator`, `AutomationStepRow`, `AuditLogRow`, `StatCard`, `EmptyState`, `SkeletonBlock`.

Avoid ambiguous generic names like `Card2`, `Wrapper`, `Box`, `Item` as final component names — always name by domain content.

---

## 38. File/Folder Structure

```
src/
├── components/
│   ├── ui/              # Button, Input, Modal, Toast, Badge, Card — generic primitives
│   ├── navigation/       # Navbar, Sidebar, Breadcrumbs, Tabs
│   ├── scholarship/      # ScholarshipCard, ScholarshipFilters
│   ├── eligibility/      # EligibilityCard, RuleBuilder, WhatIfSimulator, ConfidenceIndicator
│   ├── ai/               # AIMessage, SourceCard, AssistantPanel
│   ├── documents/        # DocumentCard, FileUpload
│   └── application/      # ApplicationTimeline, AutomationStepRow
├── pages/
├── layouts/              # AppShell, AuthLayout
├── hooks/
├── services/             # axios instances, API modules
├── store/
├── utils/
├── styles/
│   ├── globals.css
│   ├── tokens.css
│   └── components.css
└── assets/
```

Adapt module names to match backend domain boundaries (scholarship, eligibility, ai, documents, application) so component folders map 1:1 to API service modules.

---

## 39. Design Anti-Patterns

Do not:
- Use colors outside the token list in §3.
- Introduce a new border-radius value outside §8.
- Add gradients anywhere except a single subtle background wash on the Login/marketing page.
- Use glassmorphism (blur + transparency) anywhere in the product UI.
- Stack more than one shadow level on a single element.
- Place a hero/marketing-style banner inside a dashboard page.
- Give the same action a different button style on two different pages.
- Use emoji as functional UI icons.
- Mix Lucide with any other icon set.
- Use an arbitrary font size not listed in §4.
- Animate more than one property per interaction, or animate on scroll.
- Use a popup/modal for non-critical confirmations that a toast could handle.
- Add decoration (illustration, pattern, color block) that doesn't communicate state or content.
- Present an AI-generated eligibility claim without a visible source or verification marker (§18).

---

## 40. Human-Made Quality Checklist

Before marking any page complete, verify:

- [ ] Visual hierarchy — one clear primary action, headings scale correctly
- [ ] Typography — only tokens from §4 used
- [ ] Spacing — only tokens from §5 used, no arbitrary margins
- [ ] Alignment — grid-aligned, consistent gutters
- [ ] Color consistency — only tokens from §3
- [ ] Responsive behavior — verified at all five breakpoints (§29)
- [ ] Accessibility — keyboard nav, contrast, ARIA labels checked (§30)
- [ ] Loading states — skeleton or spinner implemented, not a blank screen
- [ ] Error states — plain-language message + recovery action present
- [ ] Empty states — icon + message + action present, not "No data"
- [ ] Hover states — defined for every interactive element
- [ ] Focus states — visible on every focusable element
- [ ] Disabled states — visually distinct, `aria-disabled` set
- [ ] Interaction feedback — button/loading/success feedback on every action
- [ ] Mobile usability — tap targets ≥ 40px, no horizontal scroll on body content
- [ ] Data density — tables/lists legible, not cramped
- [ ] Component consistency — reused existing component, didn't invent a one-off
- [ ] AI source transparency — AI content labeled, sources shown where applicable (§18)

---

## 41. Implementation Guidelines

- All values in this document (color hex, spacing, radius, shadow, transition, breakpoints) are final and implementation-ready — do not substitute equivalent-looking values.
- Centralize all tokens in `styles/tokens.css` (§36) and import once at the app root; components consume variables, never redefine them.
- If using Tailwind alongside these tokens, extend `tailwind.config.js` `theme.extend` to map each CSS variable (e.g., `colors.primary: 'var(--color-primary)'`) rather than using Tailwind's default palette.
- If using Material UI for selected components (date picker, data grid), override MUI's theme object with these exact token values so MUI components visually match custom ones — never leave MUI defaults (its default blue, default radius) unstyled alongside custom components.
- Every new component must be checked against §39 (Anti-Patterns) and §40 (Checklist) before being considered done.

---

## 42. Final Design Direction

The final interface should read as a **polished, modern education/government SaaS platform** — clean, professional, calm, trustworthy, data-focused, accessible, and evidently human-designed rather than templated. It should feel closer to a carefully designed enterprise product built by an experienced in-house design team than a student or hackathon project, while remaining implementable with a lean React + Tailwind + MUI stack. Every visual decision in this document exists to serve one of: clarity, trust, or usability — nothing is included for decoration alone.
