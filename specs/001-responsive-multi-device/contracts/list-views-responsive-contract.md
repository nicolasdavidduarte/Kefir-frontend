# UI Contract: Responsive List Views & Isolated Table Displays

**Feature**: `001-responsive-multi-device`  
**Locations**:
- `src/pages/customers/CustomerListPage.tsx`
- `src/pages/accounts/AccountListPage.tsx`
- `src/pages/loans/LoanListPage.tsx`
- `src/pages/users/UserListPage.tsx`
- `src/pages/banks/BankListPage.tsx`
- `src/pages/currencies/CurrencyListPage.tsx`
- `src/components/customers/CustomerTable.tsx`
- `src/components/users/UserTable.tsx`
- `src/components/accounts/AccountTable.tsx`
- `src/components/loans/LoanTable.tsx`

---

## 1. List View Header Contract (FR-010, US2 Scenario 4)

### Structure & Layout

Every module list view features a header container (`tableHeader`) that presents the module title, explanatory description, and primary action buttons (such as `+ New Customer` or `+ New Account`).

```tsx
<div style={{
    ...styles.tableHeader,
    ...(isMobile ? styles.tableHeaderMobile : {})
}}>
    <div>
        <h2 style={styles.title}>{title}</h2>
        <p style={styles.subtitle}>{subtitle}</p>
    </div>
    <button
        onClick={handleAction}
        style={{
            ...styles.addBtn,
            ...(isMobile ? styles.addBtnMobile : {})
        }}
    >
        {actionLabel}
    </button>
</div>
```

### Style Specifications Across Viewports

#### Desktop / Tablet (`width >= 768px`)
- `tableHeader`:
  - `display: 'flex'`
  - `flexDirection: 'row'`
  - `justifyContent: 'space-between'`
  - `alignItems: 'center'`
  - `width: '100%'`
- `addBtn`:
  - `width: 'auto'`
  - `padding: '8px 14px'`
  - `fontSize: '13px'`

#### Mobile (`width < 768px`)
- `tableHeaderMobile`:
  - `flexDirection: 'column'`
  - `alignItems: 'stretch'` (or `alignItems: 'flex-start'`)
  - `gap: '12px'`
  - `width: '100%'`
- `addBtnMobile`:
  - `width: '100%'`
  - `minHeight: '44px'` (accessible touch target)
  - `padding: '10px 16px'`
  - `fontSize: '14px'`
  - `textAlign: 'center'`

---

## 2. Tabular Data Isolation Contract (FR-005)

### Structure & Layout

Every tabular component rendering an HTML `<table>` MUST encapsulate the table within a dedicated horizontal scroll container:

```tsx
<div
    style={{
        width: '100%',
        overflowX: 'auto',
        WebkitOverflowScrolling: 'touch'
    }}
    className="table-scroll-container"
>
    <table style={{
        ...styles.table,
        minWidth: '650px', // Prevents cell collision on compact screens
        width: '100%',
        borderCollapse: 'collapse'
    }}>
        <thead>...</thead>
        <tbody>...</tbody>
    </table>
</div>
```

### Behavior Guarantees
1. **Isolated Scrolling**: If columns exceed the available viewport width, only the table scrolls horizontally. The parent card and main viewport NEVER scroll horizontally.
2. **Readability Protection**: Columns adhere to min-width boundaries, preventing data truncation or overlapping text badges.
3. **Touch Targeting**: Row selection click/tap targets maintain minimum 44px vertical height to avoid accidental mis-taps.

---

## 3. Pagination Controls Contract

### Layout Across Viewports
- **Mobile (`< 768px`)**:
  - `paginationContainer`: `flexWrap: 'wrap'`, `gap: '10px'`, `justifyContent: 'center'`.
  - `pageBtn`: Minimum touch area `padding: '8px 14px'`, `minHeight: '44px'`.
  - `pageInfo`: Clean inline span positioned without overlapping button bounds.
