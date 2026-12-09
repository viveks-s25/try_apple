---
name: Liquid Glass
colors:
  surface: '#131315'
  surface-dim: '#131315'
  surface-bright: '#39393b'
  surface-container-lowest: '#0e0e10'
  surface-container-low: '#1b1b1d'
  surface-container: '#1f1f21'
  surface-container-high: '#2a2a2c'
  surface-container-highest: '#353437'
  on-surface: '#e4e2e4'
  on-surface-variant: '#c0c6d6'
  inverse-surface: '#e4e2e4'
  inverse-on-surface: '#303032'
  outline: '#8b91a0'
  outline-variant: '#414754'
  surface-tint: '#aac7ff'
  primary: '#aac7ff'
  on-primary: '#003064'
  primary-container: '#3e90ff'
  on-primary-container: '#002957'
  inverse-primary: '#005db8'
  secondary: '#c2c1ff'
  on-secondary: '#1800a7'
  secondary-container: '#3630bf'
  on-secondary-container: '#b1b1ff'
  tertiary: '#68d3ff'
  on-tertiary: '#003546'
  tertiary-container: '#139cc7'
  on-tertiary-container: '#002e3d'
  error: '#ffb4ab'
  on-error: '#690005'
  error-container: '#93000a'
  on-error-container: '#ffdad6'
  primary-fixed: '#d6e3ff'
  primary-fixed-dim: '#aac7ff'
  on-primary-fixed: '#001b3e'
  on-primary-fixed-variant: '#00468d'
  secondary-fixed: '#e2dfff'
  secondary-fixed-dim: '#c2c1ff'
  on-secondary-fixed: '#0c006b'
  on-secondary-fixed-variant: '#332dbc'
  tertiary-fixed: '#bee9ff'
  tertiary-fixed-dim: '#68d3ff'
  on-tertiary-fixed: '#001f2a'
  on-tertiary-fixed-variant: '#004d64'
  background: '#131315'
  on-background: '#e4e2e4'
  surface-variant: '#353437'
typography:
  display:
    fontFamily: Inter
    fontSize: 2.25rem
    fontWeight: '700'
    lineHeight: 2.75rem
    letterSpacing: -0.025em
  headline-lg:
    fontFamily: Inter
    fontSize: 1.75rem
    fontWeight: '600'
    lineHeight: 2.25rem
    letterSpacing: -0.02em
  headline-md:
    fontFamily: Inter
    fontSize: 1.375rem
    fontWeight: '600'
    lineHeight: 1.75rem
    letterSpacing: -0.015em
  title:
    fontFamily: Inter
    fontSize: 1.125rem
    fontWeight: '600'
    lineHeight: 1.5rem
    letterSpacing: -0.01em
  body-lg:
    fontFamily: Inter
    fontSize: 0.9375rem
    fontWeight: '400'
    lineHeight: 1.375rem
    letterSpacing: -0.005em
  body-md:
    fontFamily: Inter
    fontSize: 0.8125rem
    fontWeight: '400'
    lineHeight: 1.25rem
    letterSpacing: 0em
  label-md:
    fontFamily: Inter
    fontSize: 0.75rem
    fontWeight: '500'
    lineHeight: 1rem
    letterSpacing: 0.01em
  label-sm:
    fontFamily: Inter
    fontSize: 0.6875rem
    fontWeight: '500'
    lineHeight: 0.875rem
    letterSpacing: 0.02em
  dock-badge:
    fontFamily: Inter
    fontSize: 0.625rem
    fontWeight: '700'
    lineHeight: 0.75rem
    letterSpacing: 0.025em
rounded:
  sm: 0.25rem
  DEFAULT: 0.5rem
  md: 0.75rem
  lg: 1rem
  xl: 1.5rem
  full: 9999px
spacing:
  gutter: 1rem
  gutter-sm: 0.5rem
  margin: 1.25rem
  margin-dock: 0.75rem
  space-xs: 0.25rem
  space-sm: 0.5rem
  space-md: 0.75rem
  space-lg: 1.25rem
  space-xl: 1.75rem
---

## Brand & Style

This design system introduces an ultra-refined, progressive desktop operating system experience centered on the concept of **Liquid Glass**. It bridges physical optics and digital clarity, establishing an environment where interface layers behave like polished optical substrates: refractive, vibrant, and context-aware.

### Target Audience & Emotional Intent
- **Audience:** Power users, creative technologists, web developers, and modern digital connoisseurs seeking an authentic, responsive desktop environment directly within web runtimes.
- **Tone:** Pristine, tactile, fluid, and commanding. Every window, sheet, and menu evokes spatial weight and physical glass dynamics without obstructing workflow efficiency.
- **Design Philosophy:** Organic translucent glassmorphism paired with strict desktop utilitarianism. Surfaces adaptively tint against desktop wallpaper vibrancy while micro-interactions (specular rim lighting, physical button clicks, continuous squircle continuity) preserve an unmistakable desktop feel.

## Colors

The color palette is calibrated around Apple-native optical spectrums, operating in dual dynamic environments with a native default toward deep ambient glass.

### System Accent & Tonal Foundations
- **Primary Accent (`#0A84FF`):** Tahoe Deep Azure. Drives active focus rings, selected table rows, active toggle fills, and primary interactive affordances.
- **Secondary Accent (`#5E5CE6`):** Electric Indigo. Utilized for contextual actions, secondary focus badges, and complementary window states.
- **Tertiary Accent (`#64D2FF`):** Cyan Specular. Reserved for delicate rim lighting, active audio/media scrubbing bars, and micro-metric graphs.
- **Neutral Core (`#1C1C1E`):** Obsidian Substrate. Anchors translucent backplanes, context sheet containers, and deep spatial underlays.

### Semantic Traffic Lights (Window Controls)
- **Close:** `#FF5F56` (Active glyph: `#4C0002`)
- **Minimize:** `#FFBD2E` (Active glyph: `#5E3B00`)
- **Fullscreen / Zoom:** `#27C93F` (Active glyph: `#0A4D14`)
Each light incorporates a `0.5px` inner inset stroke (`rgba(0,0,0,0.12)`) and reveals symbol vector glyphs strictly upon cluster hover.

### Dynamic Translucency Scales
- **Window Backdrops:**
  - Dark Mode: `rgba(28, 28, 30, 0.72)` with `backdrop-filter: blur(28px) saturate(190%)`
  - Light Mode: `rgba(255, 255, 255, 0.68)` with `backdrop-filter: blur(28px) saturate(200%)`
- **Sidebar & Vibrant Chrome:**
  - Dark Mode: `rgba(38, 38, 42, 0.52)`
  - Light Mode: `rgba(242, 242, 247, 0.55)`
- **Dock Floating Shelf:**
  - Dark Mode: `rgba(255, 255, 255, 0.08)` over Obsidian Base `rgba(22, 22, 24, 0.65)`
  - Light Mode: `rgba(255, 255, 255, 0.40)` with specular edge border `rgba(255, 255, 255, 0.55)`

## Typography

The typography system relies on clean, geometric grotesques that emulate Apple's San Francisco optical scaling standard. While tokens map to variable Inter for deterministic web compilation, the font stack cascades directly to `-apple-system, BlinkMacSystemFont, "SF Pro Text", "SF Pro Display"` before fallback.

### Typographic Disciplines
- **Optical Tracking:** Tighter negative letter spacing on larger headlines (`-0.025em`) ensures typographic gravity and crisp window titles. Smaller labels apply positive letter spacing (`+0.01em` to `+0.025em`) to retain legibility through dense glass refraction.
- **Window Headers & Modal Titles:** Restricted to `title` (`1.125rem`, semi-bold) with strict center or leading alignment and vertical centered baseline alignment against traffic lights.
- **Numbers & Metrics:** Tabular figures (`font-variant-numeric: tabular-nums`) must be activated for Finder list views, menu bar clock elements, and status monitors.

## Layout & Spacing

The spatial model replicates a multi-tiered operating system canvas featuring a persistent top Menu Bar, dynamic floating Window Viewports, and a bottom shelf Dock.

### Shell Architecture & Grid Dynamics
- **Top Menu Bar:** Fixed `28px` height spanning 100vw, pinned to the top edge with `z-index: 9999`. Internal padding uses `space-md` horizontally.
- **Window Bounds:** Windows employ freeform coordinate positioning (`left`, `top`, `width`, `height`) constrained within a desktop margin of `12px` from screen perimeters and menu bounds.
- **Internal Window Layout:** Two-pane or three-pane split layout utilizing CSS Grid or Flex:
  - Sidebar: fixed width between `210px` and `260px` with fluid main panel.
  - Split gutters utilize `gutter-sm` (`0.5rem`) with `1px` subtle divider lines.
- **Dock Positioning:** Centered horizontally along the screen bottom, hovering `margin-dock` (`0.75rem`) above the edge with dynamic auto-sizing padding based on icon density.

## Elevation & Depth

Visual hierarchy is constructed through optical transmission levels, compound specular borders, and spatial drop shadows. Surfaces do not rely solely on flat elevation steps; instead, depth is expressed by layered refraction and light gathering at edges.

### Ambient Shadow Scales
- **Window Inactive:** `0 12px 30px -10px rgba(0, 0, 0, 0.45), 0 4px 12px -2px rgba(0, 0, 0, 0.25)`
- **Window Active (Key Window):** `0 28px 64px -14px rgba(0, 0, 0, 0.65), 0 12px 24px -4px rgba(0, 0, 0, 0.35), 0 0 0 1px rgba(255, 255, 255, 0.14)`
- **Context Menus & Flyouts:** `0 14px 28px -4px rgba(0, 0, 0, 0.50), 0 2px 8px 0 rgba(0, 0, 0, 0.20)`
- **Dock Shelf:** `0 20px 40px -8px rgba(0, 0, 0, 0.55), inset 0 1px 1px 0 rgba(255, 255, 255, 0.35)`

### Specular Edge Refraction
Every floating glass surface incorporates a physical rim reflection simulated via:
- Outer rim: `1px solid rgba(255, 255, 255, 0.16)`
- Inner glow: `inset 0 1px 0 0 rgba(255, 255, 255, 0.22), inset 0 -1px 0 0 rgba(0, 0, 0, 0.35)`
This yields realistic environmental light catching the upper beveled lip of glass panes.

## Shapes

The geometry reflects authentic Apple squircle and continuous corner radii (`smooth corner curvature`). Sharp 90-degree corners are completely absent.

### Geometry Specifications
- **Operating Windows:** Standard outer radius of `20px` to `24px` with matched concentric inner panel radiuses (`14px` to `16px`).
- **Dock Container:** Continuous pill-shelf curved at `24px`.
- **Application Icons:** Strict macOS squircle (`border-radius: 22.37%`). Icons must never be pure circles or simple rounded rectangles.
- **Traffic Light Controls:** Perfect circles of `12px` diameter spaced with `8px` center-to-center clearance.
- **Context Menus & Sheets:** Uniform radius of `12px` with internal row selection pills curved at `6px`.

## Components

### 1. Window Frame & Titlebar
- **Structure:** Unified titlebar and toolbar with a height of `52px`.
- **Traffic Lights:** Left-aligned at `margin-left: 16px`, containing close (`#FF5F56`), minimize (`#FFBD2E`), and expand (`#27C93F`). Hovering anywhere over the traffic light cluster reveals micro-glyphs (✕, —, ⤢) inside the circles with an opacity transition of `120ms ease`.
- **Title Text:** Aligned center or adjacent to view switcher controls, styled in `title` typography with subtle text shadow (`0 1px 2px rgba(0,0,0,0.4)`).
- **Vibrancy:** The window header seamlessly blends into the sidebar using `backdrop-filter: blur(28px)`.

### 2. The Dock
- **Container:** Floating translucent horizontal dock shelf styled with `backdrop-filter: blur(35px) saturate(210%)`, rounded at `24px`, bordered with a `1px` high-specular top edge.
- **Icon Mechanics:** Items sit centered vertically with a rest size of `52px × 52px`. Magnification scales adjacent items on hover along a sinusoidal curve up to `76px` with spring-physics transitions.
- **Running Indicators:** A `4px` luminous dot centered `4px` beneath active application squircle icons.

### 3. Glass Buttons & Segmented Controls
- **Standard Button:** `height: 28px`, padding `0 12px`, radius `6px`. Surface is `rgba(255, 255, 255, 0.08)` with a `1px` stroke of `rgba(255, 255, 255, 0.12)`. On hover, surface brightens to `rgba(255, 255, 255, 0.15)`. Active press depresses scale to `0.97`.
- **Accent Button:** Filled with `primary_color_hex` (`#0A84FF`), accompanied by an inset specular highlight along the upper half `linear-gradient(180deg, rgba(255,255,255,0.2) 0%, rgba(255,255,255,0) 100%)`.
- **Segmented Control:** Recessed pill tray (`rgba(0,0,0,0.25)`) housing floating glass segments. Selected segment elevates with a soft white-tinted glass plate and micro drop shadow.

### 4. Input Fields & Search Bars
- **Surface:** Inset pill or `8px` rounded rectangle with `background: rgba(0, 0, 0, 0.22)`, inset border `1px solid rgba(255, 255, 255, 0.08)`.
- **Focus State:** Border transitions to `rgba(10, 132, 255, 0.65)` supplemented by a dual-ring glow: `box-shadow: 0 0 0 3px rgba(10, 132, 255, 0.25)`.
- **Search Affordance:** Prefixed with a muted magnifying glass vector icon and a persistent trailing clearance glyph (`✕` inside a solid circle) upon input.

### 5. Checkboxes, Radios, & Switches
- **Switch:** Classic macOS toggle `38px × 22px`. Track uses `rgba(120, 120, 128, 0.32)` when off, transitioning to `#34C759` or `#0A84FF` when on. The circular knob (`18px`) is pure `#FFFFFF` with a crisp directional shadow.
- **Checkbox:** `16px × 16px` rounded square (`radius: 4px`), displaying a crisp white check vector when active.

### 6. Context Menus & Popovers
- **Panel Surface:** Dense glass filter (`blur(32px) saturate(220%)`), padded by `4px`, radius `10px`.
- **List Items:** `height: 24px`, flex-aligned with `label-md`. Hovering applies an active Azure tint background (`#0A84FF`) across the item, switching label and icon colors instantly to `#FFFFFF`. Dividers consist of `1px` hairline rules with `margin: 4px 6px`.