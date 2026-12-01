# Implementation Plan: Responsive Multi-Device Display

**Branch**: `001-responsive-multi-device` | **Date**: 2026-09-21 (Updated) | **Spec**: [spec.md](./spec.md)

**Input**: Feature specification updates from `/specs/001-responsive-multi-device/spec.md` (FR-005 isolated table scrolling, FR-010 list view header stacking, and US2 Scenario 4).

## Summary

The objective of this feature is to deliver an equal, high-quality user experience across smartphones (< 768px), tablets (768px–1023px), and desktops (>= 1024px) by resolving overlapping UI elements, constrained viewports, and cramped layouts. 

The technical approach introduces a lightweight, zero-dependency `useViewport` hook in `src/hooks/useViewport.ts` that provides reactive screen classification flags (`isMobile`, `isTablet`, `isDesktop`). This enables component-colocated style objects (`React.CSSProperties`) to adapt fluidly:
1. `Dashboard.tsx` converts from a fixed 2-column grid to a single-column layout on mobile, replacing the persistent sidebar with an accessible off-canvas slide-out drawer controlled by a top bar hamburger toggle.
2. Form and summary grids in creation and detail pages reflow dynamically from 2 columns into a single column (`1fr`) on compact screens.
3. List view headers (`tableHeader`) across entity list pages (`CustomerListPage`, `AccountListPage`, `LoanListPage`, `UserListPage`, etc.) stack vertically (`flex-col`) or wrap cleanly on compact viewports (< 768px), preventing action buttons (e.g. `+ New Customer`) and search/filter controls from expanding header rows beyond 100% screen width (FR-010, US2 Scenario 4).
4. All tabular data components (`CustomerTable`, `UserTable`, `AccountTable`, `LoanTable`, etc.) enforce isolated containerized horizontal scrolling (`overflowX: 'auto'`) inside a scroll wrapper container, ensuring table contents never expand the parent card or document boundaries (FR-005).
5. Component paddings, touch targets (minimum 44x44px equivalent), and dropdown positions are optimized for mobile touchscreens while strictly preserving all existing technologies and avoiding automated test additions.

## Technical Context

**Language/Version**: TypeScript 6.0 (ES2023 target, `verbatimModuleSyntax`, `erasableSyntaxOnly`)  
**Primary Dependencies**: React 19.2.6, React DOM 19.2.6, Vite 8.0.12, React Icons 5.6.0  
**Storage**: `localStorage` (auth token/user), `sessionStorage` (system audit log)  
**Testing**: Zero-test architecture per repository constitution. Quality assurance via `tsc -b` compilation, ESLint static analysis, and manual browser responsive emulation.  
**Target Platform**: Modern responsive web browsers across smartphones, tablets, laptops, and desktops.  
**Project Type**: Single Page Web Application (SPA).  
**Performance Goals**: 60fps smooth layout reflow, 0 layout shifts upon orientation change, module navigation in <= 2 taps on mobile, 0 horizontal document overflow.  
**Constraints**: Zero new external libraries/frameworks (no Tailwind, CSS modules, or state libraries); strictly colocated style objects and CSS properties; non-destructive preservation of existing application logic.  
**Scale/Scope**: Top-level application shell (`Dashboard.tsx`, `LoginPage.tsx`), 9 domain modules, list view headers, forms, and table components.

## Constitution Check

*GATE: Must pass before Phase 0 research. Re-check after Phase 1 design.*

| Principle / Rule | Compliance Status | Assessment / Implementation Details |
|---|---|---|
| **I. Technology Stack Fidelity** | **PASS** | Uses only React 19, TypeScript, and `react-icons/fa`. No new dependencies added. |
| **II. Zero-Test Architecture** | **PASS** | Strictly 0 automated test files or test dependencies added. Quality verified via `tsc -b`, ESLint, and DevTools responsive emulation. |
| **III. Strict TypeScript & Module Semantics** | **PASS** | Explicit types for all new hooks and props (`ViewportState`), `import type` enforced, explicit file extensions used. |
| **IV. Modular Component & View Architecture** | **PASS** | Follows modular directory structure (`src/hooks/useViewport.ts`, pages in `src/pages/`, components in `src/components/`). |
| **V. Colocated Style Objects & Zero-External-CSS** | **PASS** | Uses component-colocated style objects typed with `React.CSSProperties` and minimal global CSS adjustments in `src/index.css` / `src/App.css`. |
| **VI. Centralized API Fetch & Typed Error Handling** | **PASS** | Backend endpoints, API client, and models remain completely untouched. |
| **VII. Native React State & Session Storage Patterns** | **PASS** | Viewport detection and drawer toggle use native `useState`, `useEffect`, and `useCallback`. |
| **Code Preservation & Improvement Protocol** | **PASS** | Retains existing visual aesthetics and logic; introduces non-destructive responsive adaptations. |

## Project Structure

### Documentation (this feature)

```text
specs/001-responsive-multi-device/
├── spec.md              # Feature specification
├── plan.md              # This implementation plan
├── research.md          # Technical research & decisions (Phase 0)
├── data-model.md        # Responsive models and breakpoints (Phase 1)
├── quickstart.md        # Step-by-step validation guide (Phase 1)
├── contracts/           # Component and hook contracts (Phase 1)
│   ├── use-viewport-contract.md
│   ├── dashboard-navigation-contract.md
│   └── list-views-responsive-contract.md
└── checklists/
    └── requirements.md  # Requirements quality validation checklist
```

### Source Code (repository root)

```text
src/
├── App.css                          # Shared global layout utilities & scroll container styles
├── App.tsx                          # Root auth gate orchestrator
├── hooks/
│   ├── useHistory.ts                # Existing session history hook
│   └── useViewport.ts               # [NEW] Responsive viewport detection hook
├── index.css                        # Root document resets and scrollbar styling
├── pages/
│   ├── Dashboard.tsx                # [UPDATE] Responsive grid, mobile header & drawer navigation
│   ├── LoginPage.tsx                # [UPDATE] Responsive card padding & keyboard scrolling
│   ├── accounts/
│   │   ├── AccountDetailPage.tsx    # [UPDATE] Responsive summary grid reflow
│   │   ├── AccountListPage.tsx      # [UPDATE] Responsive header stacking (FR-010) & pagination
│   │   └── NewAccountPage.tsx       # [UPDATE] Responsive 1-column form reflow
│   ├── customers/
│   │   ├── CustomerDetailPage.tsx   # [UPDATE] Responsive summary grid reflow
│   │   ├── CustomerListPage.tsx     # [UPDATE] Responsive header stacking (FR-010) & pagination
│   │   └── NewCustomerPage.tsx      # [UPDATE] Responsive 1-column form reflow
│   ├── loans/
│   │   ├── LoanDetailPage.tsx       # [UPDATE] Responsive summary grid & installments scroll
│   │   ├── LoanListPage.tsx         # [UPDATE] Responsive header stacking (FR-010) & pagination
│   │   └── NewLoanPage.tsx          # [UPDATE] Responsive 1-column form reflow
│   └── users/
│       ├── NewUserPage.tsx          # [UPDATE] Responsive 1-column form reflow
│       └── UserListPage.tsx         # [UPDATE] Responsive header stacking (FR-010) & pagination
├── components/
│   ├── accounts/AccountTable.tsx    # [UPDATE] Contained touch-friendly horizontal scroll (FR-005)
│   ├── customers/
│   │   ├── CustomerAutocomplete.tsx # [UPDATE] Viewport-bounded dropdown positioning
│   │   └── CustomerTable.tsx        # [UPDATE] Isolated table scroll container wrapper (FR-005)
│   ├── loans/
│   │   ├── LoanInstallmentTable.tsx # [UPDATE] Contained touch-friendly horizontal scroll (FR-005)
│   │   └── LoanTable.tsx            # [UPDATE] Contained touch-friendly horizontal scroll (FR-005)
│   └── users/UserTable.tsx          # [UPDATE] Isolated table scroll container wrapper (FR-005)
└── types/                           # Existing entity type definitions
```

## Complexity Tracking

> **Constitution check passed without violations. No complexity exemptions required.**

| Violation | Why Needed | Simpler Alternative Rejected Because |
|---|---|---|
| *None* | *N/A* | *N/A* |
