# Quickstart Validation Guide: Responsive Multi-Device Display

**Feature**: `001-responsive-multi-device`  
**Date**: 2026-09-21 (Updated)  
**Status**: Completed

## Overview

This guide outlines the validation procedures to verify that all Kefir frontend pages render correctly and provide an equal user experience across smartphones, tablets, and desktop devices without overlapping objects, cramped headers, or broken layouts.

In accordance with the repository constitution, automated test suites are not used. Verification is executed using browser-based DevTools responsive device simulation and static quality gates.

---

## 1. Prerequisites & Environment Setup

1. **Install Dependencies**:
   ```bash
   npm install
   ```

2. **Start the Development Server**:
   ```bash
   npm run dev
   ```
   Open `http://localhost:5173` in a modern browser (Google Chrome, Firefox, or Safari).

3. **Open Browser DevTools**:
   - Press `F12` or `Cmd + Option + I`.
   - Toggle Device Mode (`Cmd + Shift + M` / `Ctrl + Shift + M`).

---

## 2. Test Viewport Matrix

Validate each workflow against these representative viewport sizes:

| Device Type | Width x Height | Representative Devices |
|---|---|---|
| **Compact Smartphone** | 320 x 568 | iPhone SE (1st gen) |
| **Standard Smartphone** | 375 x 667 / 390 x 844 | iPhone 8 / iPhone 12/13/14 |
| **Tablet (Portrait)** | 768 x 1024 | iPad Mini / iPad (Portrait) |
| **Tablet (Landscape)** | 1024 x 768 | iPad (Landscape) |
| **Desktop / Laptop** | 1440 x 900 | Standard Laptop Display |

---

## 3. Step-by-Step Validation Scenarios

### Scenario 1: Mobile Authentication Viewport Adaptability
- **Viewport**: 375 x 667
- **Action**:
  1. Open the login page.
  2. Verify that the login card fits comfortably on screen without horizontal scroll or truncated borders.
  3. Inspect fields with the virtual keyboard simulated; verify inputs remain visible and the card can scroll vertically if needed.
  4. Submit login credentials.
- **Expected Outcome**: Login card is centered, padding is well-proportioned, and submission works seamlessly.

### Scenario 2: Smartphone Dashboard & Off-Canvas Navigation
- **Viewport**: 375 x 667 & 320 x 568
- **Action**:
  1. Log in to the application.
  2. Verify that the desktop sidebar is hidden and a top bar with a hamburger icon (`FaBars`) is displayed.
  3. Verify that the timeline activity cards fit the screen width without overlapping badges or truncated text.
  4. Tap the hamburger icon to open the off-canvas navigation drawer.
  5. Tap outside the drawer (on the backdrop) to verify it closes cleanly.
  6. Reopen the drawer and tap "Accounts".
- **Expected Outcome**:
  - Drawer opens smoothly over the screen with a semi-transparent backdrop.
  - Selecting "Accounts" transitions the view and immediately closes the drawer.
  - Zero horizontal document scrolling on the page body.

### Scenario 3: List View Headers & Isolated Table Scrolling (FR-005, FR-010, US2 Scenario 4)
- **Viewport**: 375 x 667 & 320 x 568
- **Action**:
  1. Navigate to "Customers", "Accounts", "Loans", and "Users" list pages.
  2. Inspect the header section on each page:
     - Verify title and action button (`+ New Customer`, `+ New Account`, etc.) stack vertically (`flex-col`) or wrap cleanly.
     - Verify header width stays strictly <= 100% of the screen without pushing parent card boundaries horizontally.
     - Check that the action button has a comfortable touch target (min 44px height).
  3. Inspect the table presentation:
     - Verify that `CustomerTable` and `UserTable` are wrapped in an isolated scroll container (`table-scroll-container`).
     - Verify horizontal scrolling is contained entirely within the table wrapper.
     - Verify the page body does not scroll horizontally.
  4. Tap on an individual customer or account row to verify reliable navigation.
- **Expected Outcome**:
  - Headers reflow cleanly into vertical stacks on mobile.
  - Tables allow smooth contained horizontal swiping without page-level blowout.
  - Row tapping targets respond immediately.

### Scenario 4: Responsive Form Reflow & Autocomplete
- **Viewport**: 375 x 667
- **Action**:
  1. On the Accounts page, tap "New Account".
  2. Inspect the form layout.
  3. Type into the Customer Autocomplete field to trigger customer search suggestions.
  4. Select a customer, fill remaining fields, and submit.
- **Expected Outcome**:
  - Form fields stack into a single column (`1fr`) with full-width inputs and clear labels.
  - Autocomplete suggestion dropdown stays within visible viewport bounds and does not get cut off.
  - Action buttons ("Back", "Save") remain easily reachable.

### Scenario 5: Tablet Transition & Orientation Switching
- **Viewport**: Rotate between 768px (portrait) and 1024px (landscape).
- **Action**:
  1. Switch between portrait and landscape modes while viewing various modules.
- **Expected Outcome**:
  - Layout adapts fluidly without page reload or loss of state.
  - Content containers resize smoothly.

---

## 4. Static Quality Gates

Ensure all static analysis checks succeed prior to deployment:

```bash
npm run build
```
*Expected: TypeScript compilation passes (`tsc -b`) and Vite production bundle builds with 0 errors.*

```bash
npm run lint
```
*Expected: ESLint check passes with zero errors.*
