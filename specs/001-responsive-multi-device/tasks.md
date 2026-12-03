# Implementation Tasks: Responsive Multi-Device Display

**Feature**: `001-responsive-multi-device`  
**Plan**: [plan.md](./plan.md) | **Spec**: [spec.md](./spec.md) | **Contract**: [contracts/list-views-responsive-contract.md](./contracts/list-views-responsive-contract.md)

## Phase 1: Setup (Shared Infrastructure)

**Purpose**: Initialize responsive hooks and foundational styling utilities

- [X] T001 Create responsive viewport interface and types (`ViewportState`, `BREAKPOINTS`) in `src/hooks/useViewport.ts`
- [X] T002 [P] Add responsive scrollbar utilities and global layout resets in `src/index.css`

---

## Phase 2: Foundational (Blocking Prerequisites)

**Purpose**: Core viewport detection and layout primitives that MUST be completed before any user story implementation

**⚠️ CRITICAL**: No user story work can begin until this phase is complete

- [X] T003 Implement `useViewport` hook with `window.matchMedia`, resize listeners, and cleanup in `src/hooks/useViewport.ts`
- [X] T004 [P] Add mobile touch scroll and layout wrapper utilities in `src/App.css`

**Checkpoint**: Viewport detection and layout primitives ready — user story implementation can begin

---

## Phase 3: User Story 1 - Smartphone Navigation and Dashboard Usability (Priority: P1) 🎯 MVP

**Goal**: Transform `Dashboard.tsx` into a responsive single-column layout on mobile (< 768px) with an off-canvas drawer navigation, top hamburger bar, and responsive login card, eliminating element overlap and screen cutoff.

**Independent Test**: Simulate smartphone viewport (375x667px); verify login card is centered and scrolls; verify dashboard hides desktop sidebar and shows top header with hamburger toggle; verify tapping hamburger opens drawer; selecting a module switches view and closes drawer; backdrop click dismisses drawer; timeline displays stacked history without overlapping badges.

### Implementation for User Story 1

- [X] T005 [P] [US1] Implement responsive card padding and virtual keyboard scroll container in `src/pages/LoginPage.tsx`
- [X] T006 [US1] Implement responsive mobile header with branding and hamburger button (`FaBars`) in `src/pages/Dashboard.tsx`
- [X] T007 [US1] Implement off-canvas mobile navigation drawer with backdrop and close button (`FaTimes`) in `src/pages/Dashboard.tsx`
- [X] T008 [US1] Reflow system activity timeline and dashboard content area (`whiteBody`) for mobile viewports in `src/pages/Dashboard.tsx`

**Checkpoint**: User Story 1 complete. Core navigation and application shell are fully usable on smartphones.

---

## Phase 4: User Story 2 - Compact Data Tables and Record Browsing (Priority: P2)

**Goal**: Ensure all tabular data views are wrapped in isolated horizontal scroll containers (`overflow-x: auto`) per FR-005, list view headers and action buttons stack vertically (`flex-col`) on compact screens (< 768px) per FR-010 and US2 Scenario 4, and touch-friendly tap targets and responsive pagination controls prevent any page-level horizontal overflow.

**Independent Test**: In mobile viewport (375px), navigate to Accounts, Customers, Loans, and Users:
1. Verify list headers (`tableHeader`) stack vertically (`flex-col`) or wrap cleanly with full-width action buttons (`+ New Customer`, `+ New Account`, etc.) without exceeding 100% card width.
2. Verify all tables scroll horizontally strictly within their isolated wrapper container without expanding the parent card or document boundaries.
3. Verify pagination controls wrap cleanly with touch-friendly button targets (>= 44px height).
4. Verify tapping a record row reliably triggers navigation to the record's Detail view.

### Implementation for User Story 2

- [ ] T009 [P] [US2] Wrap table in isolated horizontal scroll container (`overflowX: 'auto'`) with min-width and touch-friendly cell padding in `src/components/accounts/AccountTable.tsx` per FR-005
- [ ] T010 [P] [US2] Wrap table in isolated horizontal scroll container (`table-scroll-container`, `overflowX: 'auto'`) with min-width and touch-friendly cell padding in `src/components/customers/CustomerTable.tsx` per FR-005
- [ ] T011 [P] [US2] Wrap table in isolated horizontal scroll container (`overflowX: 'auto'`) with min-width and touch-friendly cell padding in `src/components/loans/LoanTable.tsx` per FR-005
- [ ] T012 [P] [US2] Wrap installment table in isolated horizontal scroll container (`overflowX: 'auto'`) with min-width and touch-friendly cell padding in `src/components/loans/LoanInstallmentTable.tsx` per FR-005
- [ ] T013 [P] [US2] Wrap table in isolated horizontal scroll container (`table-scroll-container`, `overflowX: 'auto'`) with min-width and touch-friendly cell padding in `src/components/users/UserTable.tsx` per FR-005
- [ ] T014 [P] [US2] Wrap catalog tables in isolated horizontal scroll containers (`overflowX: 'auto'`) in `src/components/banks/BankTable.tsx`, `src/components/currencies/CurrencyTable.tsx`, `src/components/customerTypes/CustomerTypesTable.tsx`, and `src/components/loanTypes/LoanTypeTable.tsx` per FR-005
- [ ] T015 [P] [US2] Implement responsive vertical header stacking (`flex-col`, full-width `+ New Account` button) and mobile pagination in `src/pages/accounts/AccountListPage.tsx` per FR-010 and US2 Scenario 4
- [ ] T016 [P] [US2] Implement responsive vertical header stacking (`flex-col`, full-width `+ New Customer` button) and mobile pagination in `src/pages/customers/CustomerListPage.tsx` per FR-010 and US2 Scenario 4
- [ ] T017 [P] [US2] Implement responsive vertical header stacking (`flex-col`, full-width `+ New Loan` button) and mobile pagination in `src/pages/loans/LoanListPage.tsx` per FR-010 and US2 Scenario 4
- [ ] T018 [P] [US2] Implement responsive vertical header stacking (`flex-col`, full-width `+ New User` button) and mobile pagination in `src/pages/users/UserListPage.tsx` per FR-010 and US2 Scenario 4
- [ ] T019 [P] [US2] Implement responsive vertical header stacking (`flex-col`) and mobile pagination in `src/pages/banks/BankListPage.tsx`, `src/pages/currencies/CurrencyListPage.tsx`, `src/pages/customerTypes/CustomerTypeListPage.tsx`, and `src/pages/loanTypes/LoanTypeListPage.tsx` per FR-010

**Checkpoint**: User Stories 1 AND 2 complete. Tabular browsing, isolated scrolling, and stacked headers are fully functional on compact screens.

---

## Phase 5: User Story 3 - Responsive Forms and Creation Flows (Priority: P3)

**Goal**: Reflow multi-column form grids and detail summary grids into a single-column layout on compact screens (< 768px), optimize button touch targets, and ensure autocomplete dropdown menus stay bounded within the viewport.

**Independent Test**: Navigate to "New Account", "New Customer", "New Loan", and "New User" on mobile (375px); verify form fields stack into a single column with full-width inputs; type in `CustomerAutocomplete` and verify the dropdown renders within visible screen bounds; submit record; verify detail pages display labels and values cleanly without overlap.

### Implementation for User Story 3

- [ ] T020 [P] [US3] Implement responsive single-column form grid reflow and touch button sizing in `src/pages/accounts/NewAccountPage.tsx`
- [ ] T021 [P] [US3] Implement responsive single-column form grid reflow and touch button sizing in `src/pages/customers/NewCustomerPage.tsx`
- [ ] T022 [P] [US3] Implement responsive single-column form grid reflow and touch button sizing in `src/pages/loans/NewLoanPage.tsx`
- [ ] T023 [P] [US3] Implement responsive single-column form grid reflow and touch button sizing in `src/pages/users/NewUserPage.tsx`
- [ ] T024 [P] [US3] Implement viewport-bounded dropdown positioning and mobile touch selection in `src/components/customers/CustomerAutocomplete.tsx`
- [ ] T025 [P] [US3] Implement responsive summary grid reflow and header action wrap in `src/pages/accounts/AccountDetailPage.tsx`
- [ ] T026 [P] [US3] Implement responsive summary grid reflow and header action wrap in `src/pages/customers/CustomerDetailPage.tsx`
- [ ] T027 [P] [US3] Implement responsive summary grid reflow and header action wrap in `src/pages/loans/LoanDetailPage.tsx`
- [ ] T028 [P] [US3] Implement responsive summary grid reflow in `src/pages/banks/BankDetailPage.tsx`, `src/pages/currencies/CurrencyDetailPage.tsx`, `src/pages/customerTypes/CustomerTypeDetailPage.tsx`, and `src/pages/loanTypes/LoanTypeDetailPage.tsx`

**Checkpoint**: User Stories 1, 2, and 3 complete. Record creation, search autocomplete, and detail views work seamlessly on mobile.

---

## Phase 6: User Story 4 - Tablet and Adaptive Intermediate Displays (Priority: P4)

**Goal**: Refine tablet viewports (768px–1023px) across portrait and landscape orientations to ensure balanced spacing, appropriate card margins, and flawless orientation switching without state loss.

**Independent Test**: In DevTools, resize viewport to 768px (portrait) and 1024px (landscape); verify navigation and cards adapt smoothly; rotate orientation while inputs are populated and verify state is preserved without reloads.

### Implementation for User Story 4

- [ ] T029 [US4] Refine intermediate tablet layout, card paddings, and navigation transitions in `src/pages/Dashboard.tsx`
- [ ] T030 [P] [US4] Adjust tablet viewports and text layout in `src/pages/AboutPage.tsx`
- [ ] T031 [US4] Verify orientation switching handling and session preservation across tablet and mobile viewports in `src/App.tsx`

**Checkpoint**: All user stories (P1 through P4) complete and functional.

---

## Phase 7: Polish & Cross-Cutting Concerns

**Purpose**: Verification against quality gates and browser matrix

- [ ] T032 Run static compilation quality gate via `npm run build`
- [ ] T033 Run ESLint verification via `npm run lint`
- [ ] T034 Execute end-to-end manual validation matrix across 320px, 375px, 768px, 1024px, and 1440px viewports per `specs/001-responsive-multi-device/quickstart.md`

---

## Dependencies & Execution Order

### Phase Dependencies

- **Setup (Phase 1)**: Completed (`[X]`).
- **Foundational (Phase 2)**: Completed (`[X]`).
- **User Story 1 (Phase 3)**: Completed (`[X]`).
- **User Story 2 (Phase 4)**: Unblocked; can proceed immediately.
- **User Story 3 (Phase 5)**: Can proceed in parallel with or after US2.
- **User Story 4 (Phase 6)**: Depends on completion of layout updates in US1, US2, and US3.
- **Polish (Phase 7)**: Depends on all user story implementations being complete.

### User Story Dependencies

- **User Story 1 (P1)**: Complete.
- **User Story 2 (P2)**: Independent module list and table adjustments.
- **User Story 3 (P3)**: Independent form and detail page adjustments.
- **User Story 4 (P4)**: Intermediate tablet refinement across all modules.

### Parallel Opportunities

- **User Story 2 (Tables & Headers)**:
  - Table wrapping tasks (T009–T014) touch distinct component files and can run in parallel.
  - List header and pagination tasks (T015–T019) touch distinct page files and can run in parallel.
- **User Story 3 (Forms & Details)**:
  - Form creation pages (T020–T023), autocomplete (T024), and detail pages (T025–T028) touch distinct files and can run in parallel.

---

## Parallel Example: User Story 2 (Tables & Headers)

```bash
# Launch table wrapper isolation tasks in parallel:
Task: "Wrap table in isolated horizontal scroll container (overflowX: 'auto') in src/components/customers/CustomerTable.tsx per FR-005"
Task: "Wrap table in isolated horizontal scroll container (overflowX: 'auto') in src/components/users/UserTable.tsx per FR-005"
Task: "Wrap table in isolated horizontal scroll container (overflowX: 'auto') in src/components/accounts/AccountTable.tsx per FR-005"

# Launch list view header stacking tasks in parallel:
Task: "Implement responsive vertical header stacking (flex-col, full-width '+ New Customer' button) in src/pages/customers/CustomerListPage.tsx per FR-010"
Task: "Implement responsive vertical header stacking (flex-col, full-width '+ New Account' button) in src/pages/accounts/AccountListPage.tsx per FR-010"
```

---

## Implementation Strategy

### Incremental Delivery Status

1. **Phase 1 & 2 (Setup & Foundation)**: Complete (`[X]`).
2. **Phase 3 (User Story 1 - MVP Shell)**: Complete (`[X]`). Mobile navigation drawer, hamburger toggle, and login viewport handling are in place.
3. **Phase 4 (User Story 2 - Tables & Headers)**: NEXT UP. Wrap all tables in isolated scroll containers (FR-005) and stack list headers/actions vertically (FR-010, US2 Scenario 4).
4. **Phase 5 (User Story 3 - Forms & Details)**: Reflow creation forms and detail summary grids into single-column layouts (`1fr`).
5. **Phase 6 (User Story 4 - Tablet Adaptation)**: Optimize intermediate viewports (768px–1023px) and orientation transitions.
6. **Phase 7 (Polish & Verification)**: Verify `npm run build`, `npm run lint`, and DevTools responsive matrix.
