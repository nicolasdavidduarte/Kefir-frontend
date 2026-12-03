# Data Model: Responsive Multi-Device Display

**Feature**: `001-responsive-multi-device`  
**Date**: 2026-09-21 (Updated)  
**Status**: Completed

## Overview

This document defines the client-side state models, viewport classifications, and presentation models required to support responsive multi-device layouts across the Kefir Core Banking frontend in compliance with `spec.md` (including FR-005 isolated table scrolling and FR-010 list header stacking).

---

## 1. Viewport State Model

### `ViewportState`
Represents the reactive browser viewport dimensions and category classifications dispatched by `useViewport()`.

| Field | Type | Description |
|---|---|---|
| `width` | `number` | Current inner window width in pixels (`window.innerWidth`). |
| `height` | `number` | Current inner window height in pixels (`window.innerHeight`). |
| `isMobile` | `boolean` | `true` if `width < 768px`; triggers compact mobile phone layouts. |
| `isTablet` | `boolean` | `true` if `width >= 768px && width < 1024px`; triggers intermediate tablet layouts. |
| `isDesktop` | `boolean` | `true` if `width >= 1024px`; triggers standard desktop or laptop layouts. |

### Breakpoint Thresholds
```typescript
export const BREAKPOINTS = {
    MOBILE_MAX: 767,
    TABLET_MIN: 768,
    TABLET_MAX: 1023,
    DESKTOP_MIN: 1024
} as const;
```

---

## 2. Navigation State Model

### `MobileNavigationState`
Manages the off-canvas navigation drawer lifecycle in `Dashboard.tsx`.

| Field | Type | Description |
|---|---|---|
| `isMenuOpen` | `boolean` | Indicates whether the mobile navigation overlay drawer is open. |
| `activeView` | `View` | The currently active domain module (`history`, `users`, `accounts`, etc.). |

### State Transitions
```text
[Initial: Desktop] ──(width < 768px)──> [Mobile: Drawer Closed (isMenuOpen = false)]
[Mobile: Closed]   ──(Tap Hamburger)──> [Mobile: Drawer Open (isMenuOpen = true)]
[Mobile: Open]     ──(Tap Module)─────> [View Changes & isMenuOpen = false]
[Mobile: Open]     ──(Tap Backdrop)───> [isMenuOpen = false]
[Mobile: Open]     ──(Tap Close 'X')──> [isMenuOpen = false]
[Mobile: Any]      ──(width >= 768px)─> [Drawer Dismissed, Persistent Sidebar Restored]
```

---

## 3. List View Header Presentation Model (FR-010, US2 Scenario 4)

Governs layout and sizing of list view action bars across `CustomerListPage`, `AccountListPage`, `LoanListPage`, `UserListPage`, and catalog list views.

| Viewport Mode | Container Direction | Container Alignment | Action Button Width | Touch Height |
|---|---|---|---|---|
| **Desktop / Tablet (>= 768px)** | `row` | `space-between` / `center` | `auto` | ~34px |
| **Mobile (< 768px)** | `column` (`flex-col`) | `stretch` / `flex-start` | `100%` (or full touch block) | >= 44px (`padding: 10px 16px`) |

### Constraint Enforcements
- Header width MUST NOT exceed `100%` of parent card container.
- Title and subtitle text wrap cleanly with `wordBreak: 'break-word'` if needed.
- Action buttons (`+ New Customer`, `+ New Account`, etc.) reflow below title text with `gap: 12px`.
- Inline search/filter controls stack cleanly beneath or above action controls.

---

## 4. Isolated Table Scroll Presentation Model (FR-005)

Standardizes horizontal scrolling containment across all tabular components (`CustomerTable`, `UserTable`, `AccountTable`, `LoanTable`, `LoanInstallmentTable`, `BankTable`, `CurrencyTable`, `CustomerTypeTable`, `LoanTypeTable`).

| Component Element | CSS Properties & Styles | Behavior Guarantee |
|---|---|---|
| **Scroll Wrapper (`div.table-scroll-container`)** | `width: '100%'`, `overflowX: 'auto'`, `boxSizing: 'border-box'`, `-webkit-overflow-scrolling: 'touch'` | Isolates horizontal scrolling entirely within card container; page body overflow is 0. |
| **Inner `table`** | `width: '100%'`, `minWidth: '600px'` (or up to 800px depending on column count), `borderCollapse: 'collapse'` | Prevents column squashing; maintains clean tabular data readability. |
| **Parent Card (`whiteBody`)** | `maxWidth: '100%'`, `overflow: 'hidden'`, `boxSizing: 'border-box'` | Acts as containment boundary so table expansion never bleeds into outer shell. |
| **Table Cells (`td`, `th`)** | `padding: '12px 14px'`, touch-friendly minimum row height (~44px) | Prevents accidental mis-taps on mobile touchscreens. |

---

## 5. Responsive Form & Content Layout Models

### Form Grids (`NewAccountPage`, `NewCustomerPage`, `NewLoanPage`, `NewUserPage`)
- **Desktop/Tablet Mode**: `gridTemplateColumns: 'repeat(2, 1fr)'`, column gap: `24px`.
- **Mobile Mode (< 768px)**: `gridTemplateColumns: '1fr'`, gap: `16px`.
- **Action Buttons**: Stack or wrap with full-width tap targets on mobile.

### Content Padding & Margins
- **Desktop Mode**: Container padding: `32px`, Card padding: `24px`.
- **Tablet Mode**: Container padding: `20px`, Card padding: `20px`.
- **Mobile Mode**: Container padding: `12px 8px`, Card padding: `16px 12px`.
