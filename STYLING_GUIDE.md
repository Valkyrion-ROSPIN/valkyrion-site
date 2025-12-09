# Valkyrion OPS - Military-Grade Styling Guide

This document outlines the visual design system for Valkyrion OPS, ensuring a consistent, Palantir-style military operations platform appearance.

## Design Principles

- **Dark, cinematic, HUD-like UI** - No playful or generic SaaS aesthetics
- **Consistent theme** - All pages share the same visual language
- **War-room console feel** - Sensor globe and mission views feel like operational command centers
- **Compact, information-dense** - Military operations require efficiency, not whitespace

## Color Palette

### Backgrounds
- `valk-bg`: `#020617` - Main app background (very dark navy)
- `valk-bg-alt`: `#020014` - Slightly violet-tinted darkest
- `valk-panel`: `rgba(15,23,42,0.9)` - Panel backgrounds with transparency

### Accents
- `valk-cyan`: `#22d3ee` - Primary accent color
- `valk-cyan-soft`: `#38bdf8` - Softer cyan for hover states
- `valk-purple`: `#a78bfa` - Secondary accent

### Status Colors
- `status-active`: `#10b981` - Green for active/positive states
- `status-warning`: `#f59e0b` - Amber for warnings
- `status-critical`: `#ef4444` - Red for critical alerts

### Borders
- `valk-border`: `rgba(148,163,184,0.35)` - Subtle borders

## Typography

### Font Families
- **UI Text**: Inter (or Geist Sans) - `font-ui`
- **Data/IDs/Timestamps**: JetBrains Mono (or Geist Mono) - `font-mono`

### Text Sizes
- **Default**: `text-xs` or `text-sm` (rarely `text-base`)
- **Section Titles**: `text-xs font-semibold tracking-[0.25em] uppercase text-slate-400`
- **Data Labels**: `text-[10px] uppercase tracking-[0.22em] text-slate-500`
- **Data Values**: `font-mono text-xs text-slate-100`

### Examples
```tsx
// Section title
<p className="valk-panel-title">MISSION STATUS</p>

// Data field
<div>
  <div className="valk-data-label">LATITUDE</div>
  <div className="valk-data-value">44.1700°</div>
</div>
```

## Component Patterns

### Valk Panel (Glass Panel)
All major panels use the `.valk-panel` utility class:

```tsx
<div className="valk-panel p-3">
  <div className="valk-panel-header mb-2">
    <p className="valk-panel-title">PANEL TITLE</p>
    <span className="flex items-center gap-1 text-[10px] font-mono text-slate-500">
      LIVE
      <span className="valk-status-dot-active" />
    </span>
  </div>
  {/* Content */}
</div>
```

### Interactive Elements
Use `.valk-interactive` for clickable rows/cards:

```tsx
<button className="valk-interactive">
  {/* Content */}
</button>

// Selected state
<button className="valk-interactive valk-interactive-selected">
  {/* Content */}
</button>
```

### Buttons

**Primary Action:**
```tsx
<Button className="valk-button-primary">
  DEPLOY UAV
</Button>
```

**Ghost/Icon Button:**
```tsx
<Button className="valk-button-ghost">
  <Icon className="h-4 w-4" />
</Button>
```

### Status Indicators
```tsx
// Active
<span className="valk-status-dot-active" />

// Warning
<span className="valk-status-dot-warning" />

// Critical
<span className="valk-status-dot-critical" />
```

## Layout Patterns

### Global Background
The root layout uses a radial gradient:
```tsx
<div className="bg-[radial-gradient(circle_at_top,_#0b1120_0,_#020617_45%,_#020014_100%)]">
```

### Status Footer
Every authenticated page includes a status footer with:
- Data link status
- System mode
- UTC time

### Spacing
- **Panels**: `p-3` or `p-4` (not `p-6+`)
- **Cards**: `gap-2` or `gap-3` (not `gap-6`)
- **Compact**: Prefer smaller padding unless it's a hero section

## Page-Specific Patterns

### Map/Sensor Globe Pages
- 3-column layout: Filters (left) | Globe (center) | Details (right)
- Bottom timeline bar
- All panels use `.valk-panel`
- Globe container: `rounded-lg border border-slate-800/70 bg-slate-950/70`

### Mission Console
- Left: KPIs & rules
- Center: Timeline
- Right: Selected object details
- Timeline items with status dots and timestamps

### Dashboard
- Grid of KPI cards using `.valk-panel`
- Compact spacing
- Status indicators for alerts
- Monospace for numbers

### Task Board (Kanban)
- Columns as `.valk-panel`
- Task cards with hover states
- Priority indicators with colored bars
- AOI and Mission chips

## Utility Classes

All utility classes are defined in `app/globals.css`:

- `.valk-panel` - Glass panel container
- `.valk-panel-header` - Panel header with border
- `.valk-panel-title` - Panel title styling
- `.valk-data-label` - Data field labels
- `.valk-data-value` - Data field values
- `.valk-interactive` - Interactive element base
- `.valk-interactive-selected` - Selected state
- `.valk-button-primary` - Primary action button
- `.valk-button-ghost` - Ghost/icon button
- `.valk-status-dot` - Base status dot
- `.valk-status-dot-active` - Active status
- `.valk-status-dot-warning` - Warning status
- `.valk-status-dot-critical` - Critical status

## DOs and DON'Ts

### ✅ DO:
- Use `.valk-panel` consistently for all major panels
- Use `font-mono` for all "data" (IDs, timestamps, coordinates)
- Keep everything compact and dense
- Use subtle glows and outlines to indicate interactivity
- Use uppercase for section titles with letter-spacing
- Use status dots with glows for visual indicators

### ❌ DON'T:
- Use white/light backgrounds
- Use default primary colors or playful gradients
- Use large padding and whitespace like marketing sites
- Mix too many colors - stick to cyan, blue, purple, and muted grays
- Use lowercase for section headers
- Use large font sizes (stick to `text-xs` and `text-sm`)

## Examples

### Alert Card
```tsx
<div className="valk-interactive">
  <div className="flex items-start justify-between gap-2">
    <div className="flex-1">
      <p className="text-xs font-medium text-slate-100">{alert.title}</p>
      <p className="mt-0.5 font-mono text-[10px] text-slate-400">{alert.aoiName}</p>
    </div>
    <span className="inline-flex items-center gap-1 rounded-full px-2 py-0.5 text-[10px] font-medium uppercase bg-status-critical/10 text-status-critical">
      {alert.severity}
    </span>
  </div>
</div>
```

### Data Field
```tsx
<div>
  <div className="valk-data-label">LATITUDE</div>
  <div className="valk-data-value">44.1700°</div>
</div>
```

### Panel with Header
```tsx
<div className="valk-panel p-3">
  <div className="valk-panel-header mb-2">
    <p className="valk-panel-title">SENSOR CAPABILITIES</p>
    <span className="font-mono text-[10px] text-slate-400">TOTAL: 512</span>
  </div>
  {/* Content */}
</div>
```

## Implementation Status

✅ **Completed:**
- Tailwind theme tokens
- Global CSS utility classes
- Root layout with gradient background
- Status footer component
- Boot splash screen
- Map view styling
- Sensor globe page styling
- Dashboard styling
- Login page styling
- Main navigation styling
- Notification bell component

🔄 **In Progress:**
- Mission console page
- Task board (Kanban)
- Mission replay controls
- Rules editor UI
- Audit page

All pages should now have a consistent, military-grade appearance that matches the Palantir-style operational platform aesthetic.


