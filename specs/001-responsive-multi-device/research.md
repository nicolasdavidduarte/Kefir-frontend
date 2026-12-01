# Technical Research: Responsive Multi-Device Display

**Feature**: `001-responsive-multi-device`  
**Date**: 2026-09-21 (Updated)  
**Status**: Completed

## Overview

This research evaluates architectural and design decisions for delivering an equal, high-quality user experience across smartphones (< 768px), tablets (768px–1023px), and desktop (>= 1024px) devices for the Kefir Core Banking frontend. All decisions are strictly governed by the repository constitution: zero new dependencies, zero automated tests, strict adherence to colocated style objects, and preservation of existing backend interfaces.

Recent specification updates introduce explicit requirements:
- **FR-005**: Strict isolated horizontal scroll container (`overflow-x: auto`) wrapping tables to prevent table content from blowing out parent cards or page bounds.
- **FR-010 & US2 Scenario 4**: Module list view headers (titles, descriptions, action buttons like `+ New Customer`, and search/filter controls) must stack vertically (`flex-col`) or wrap cleanly on compact viewports (< 768px) to guarantee header rows never exceed 100% viewport width.

---

## 1. Viewport Adaptation Mechanism

### Context & Need
The Kefir frontend uses component-colocated JavaScript objects typed with `React.CSSProperties` (`const styles: { [key: string]: React.CSSProperties } = { ... }`). Standard CSS `@media` rules cannot be directly evaluated inside inline React style objects. The project needs a lightweight, native, and robust method to adapt layouts dynamically.

### Decision
Implement a custom React hook `useViewport` in `src/hooks/useViewport.ts` that uses `window.matchMedia` (with fallback to `window.innerWidth`) and dispatches responsive boolean flags (`isMobile`, `isTablet`, `isDesktop`, and `width`). Pair this with CSS media queries in `src/index.css` / `src/App.css` for purely structural document-level adjustments.

```typescript
export interface ViewportState {
    width: number;
    height: number;
    isMobile: boolean;  // < 768px
    isTablet: boolean;  // 768px - 1023px
    isDesktop: boolean; // >= 1024px
}
```

### Rationale
- Complies with Principle I (no external dependencies such as `react-responsive` or CSS frameworks).
- Complies with Principle VII (uses native `useState` and `useEffect` with event listener cleanup on unmount).
- Allows clean, declarative style overrides in components:
  ```typescript
  style={{
      ...styles.container,
      ...(isMobile ? styles.containerMobile : {})
  }}
  ```
- `matchMedia` / resize listeners are efficient and do not induce lag when listening to window bounds.

### Alternatives Considered
- **Pure CSS Class Migration**: Converting all inline style objects to CSS stylesheets. *Rejected*: Violates Principle V and the code preservation constraint ("stick to the code that is already in the repo; do not change anything from current code without asking").
- **External UI Frameworks (Tailwind / Bootstrap / Material-UI)**: *Rejected*: Explicitly prohibited by Principle I.
- **ResizeObserver / Polyfills**: *Rejected*: Unnecessary bundle weight for standard viewport breakpoint detection.

---

## 2. Navigation Architecture on Mobile & Compact Screens

### Context & Need
`Dashboard.tsx` currently renders a fixed grid layout: `gridTemplateColumns: '240px 1fr'`. On a 375px mobile screen, the sidebar occupies 240px, squeezing content into 135px and pushing headers, tables, and buttons into severe collision.

### Decision
Introduce an adaptive navigation model in `Dashboard.tsx`:
1. **Desktop / Laptop (>= 1024px)**: Keep the existing fixed 2-column sidebar layout (`240px 1fr`).
2. **Tablet (768px–1023px)**: Maintain a compact/adjusted layout with flexible content sizing.
3. **Mobile (< 768px)**:
   - Convert the dashboard container to a single-column layout (`gridTemplateColumns: '1fr'`).
   - Add a mobile top bar with Kefir branding, active module title, user indicator, and a hamburger toggle button (`FaBars` / `FaTimes` from existing `react-icons/fa`).
   - Render the navigation sidebar as an accessible off-canvas drawer / slide-over overlay with a semi-transparent backdrop.
   - Automatically close the drawer upon selecting any navigation module, ensuring immediate transition back to full-screen view.

### Rationale
- Preserves 100% of existing sidebar components and navigation handlers (`navigateTo`).
- Provides 0-collision space for the main content area when browsing records.
- Standard mobile pattern that adheres to the 2-tap requirement in the feature specification.

### Alternatives Considered
- **Bottom Navigation Bar**: *Rejected*: With 9 distinct modules (History, Users, Customers, Accounts, Loans, Banks, Currencies, Loan Types, Customer Types, About), a bottom bar would become overcrowded or require multi-level overflow.
- **Always Visible Stacking (Sidebar on top, content below)**: *Rejected*: Pushes actual content below the fold on mobile, requiring excessive scrolling before reaching business data.

---

## 3. Responsive Form Grids & Data Entry Layouts

### Context & Need
Forms in `NewAccountPage.tsx`, `NewCustomerPage.tsx`, `NewLoanPage.tsx`, and `NewUserPage.tsx` use fixed 2-column CSS grids: `gridTemplateColumns: 'repeat(2, 1fr)'`. On compact screens, this causes inputs to shrink below 140px, truncating labels, overlapping validation errors, and compressing dropdowns.

### Decision
Reflow form grids and detail summary grids dynamically based on `isMobile`:
- Default (Desktop/Tablet): `repeat(2, 1fr)` (or existing grid layout).
- Mobile (< 768px): `1fr` (single column layout).
- Full-width action buttons on mobile, or stacked buttons with clear touch heights (min 44px).
- Autocomplete suggestions overlay (`CustomerAutocomplete.tsx`) clamped to `maxWidth: '100%'` with viewport bounds protection.

### Rationale
- Single-column forms ensure inputs take the full available device width, eliminating truncation and overlap.
- Inputs remain thumb-friendly on touchscreens.

### Alternatives Considered
- **Horizontal Scrolling Forms**: *Rejected*: Poor user experience for form entry; high error rate in financial forms.

---

## 4. Tabular Data Presentation & Isolated Scroll Wrapping (FR-005)

### Context & Need
Core banking records (Accounts, Customers, Loans, Loan Installments, Users, Banks, Currencies, etc.) are presented in multi-column tables. Currently, some table components (`AccountTable`, `LoanTable`) wrap their HTML `<table>` in `<div style={{ width: '100%', overflowX: 'auto' }} className="table-scroll-container">`, while others (`CustomerTable`, `UserTable`) omit the container wrapper, exposing the parent card and page container to horizontal layout blowouts when column counts exceed mobile screen width.

### Decision
1. Standardize isolated containerized horizontal scrolling across **all** table components (`CustomerTable`, `UserTable`, `AccountTable`, `LoanTable`, `LoanInstallmentTable`, `BankTable`, `CurrencyTable`, `CustomerTypeTable`, `LoanTypeTable`).
2. Every table MUST be wrapped in a scroll container element:
   ```tsx
   <div style={{ width: '100%', overflowX: 'auto', WebkitOverflowScrolling: 'touch' }} className="table-scroll-container">
       <table style={styles.table}>
           ...
       </table>
   </div>
   ```
3. Set minimum column and table widths (`minWidth: '600px'` or tailored per table) to preserve cell readability and prevent text squashing.
4. Ensure the parent card container (`whiteBody`) has `overflow: hidden; max-width: 100%; box-sizing: border-box` to isolate scrolling entirely to the table container and guarantee 0 document-level horizontal overflow.
5. Provide visible scrollbar styling in `src/index.css` or `src/App.css` so mobile users receive visual feedback that horizontal scrolling is available.

### Rationale
- Maintains data structure integrity for banking records without altering columns or omitting critical fields.
- Eliminates page-level blowout completely.
- Fully aligns with the updated requirement FR-005.

### Alternatives Considered
- **Transforming Tables into Cards on Mobile**: *Rejected*: Would require substantial rewriting of all table components, violating the repository code preservation constraint. Isolated container scroll achieves complete responsiveness with minimal, safe modifications.

---

## 5. Responsive List View Headers and Action Controls (FR-010, US2 Scenario 4)

### Context & Need
In list views such as `CustomerListPage.tsx`, `AccountListPage.tsx`, `LoanListPage.tsx`, and `UserListPage.tsx`, the header section (`tableHeader`) is styled with `display: 'flex'`, `justifyContent: 'space-between'`, and `alignItems: 'center'`. On smartphone screens (< 768px), placing title text, subtitle descriptions, action buttons (`+ New Customer`, `+ New Account`, etc.), and search/filter inputs side-by-side pushes elements against the right boundary, causing clipping or extending past 100% viewport width.

### Decision
Refactor list view headers to adapt dynamically using `useViewport` / mobile style overrides:
1. **Desktop / Tablet (>= 768px)**:
   - Header container: `flexDirection: 'row'`, `justifyContent: 'space-between'`, `alignItems: 'center'`.
   - Action buttons: Compact inline button (`width: 'auto'`).
2. **Mobile (< 768px)**:
   - Header container: `flexDirection: 'column'`, `alignItems: 'stretch'`, `gap: '12px'`, `width: '100%'`.
   - Title & Subtitle: Left-aligned, wrapping cleanly within parent card.
   - Action buttons (`+ New Customer`, `+ New Account`, `+ New Loan`, `+ New User`): Reflow to full-width (`width: '100%'`) or aligned with touch target height >= 44px (`padding: '10px 16px'`), ensuring effortless tapping without mis-clicks.
   - Pagination controls: Wrap items cleanly (`flexWrap: 'wrap'`, `gap: '8px'`), ensuring "Previous", "Page X of Y", and "Next" fit small screens without horizontal scroll.

### Rationale
- Prevents header controls from exceeding 100% viewport width, satisfying FR-010.
- Implements User Story 2 Scenario 4 directly.
- Keeps button interaction ergonomically comfortable on one-handed mobile devices.

### Alternatives Considered
- **Floating Action Button (FAB) on Mobile**: *Rejected*: Overlays content in tables and introduces visual inconsistency with the desktop experience.
- **Collapsing Actions into Kebab Menu**: *Rejected*: Adds unnecessary tap depth when there is typically only one primary action button per list view.

---

## 6. Login Viewport Adaptability

### Context & Need
`LoginPage.tsx` uses fixed positioning and fixed card padding. When mobile keyboards deploy, the login card overflows vertically.

### Decision
- Update `pageContainer` to support vertical scrolling (`overflowY: 'auto'`, `minHeight: '100vh'`).
- Adjust `loginCard` padding to `24px 20px` on mobile screens (`isMobile`).
- Ensure logo and form inputs scale proportionally with min 44px touch targets.

---

## Conclusion

All technical decisions are thoroughly evaluated, pass all constitutional constraints, and directly address the updated requirements in `spec.md` (FR-005 and FR-010). No open clarifications remain.
