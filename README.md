# Finance Dashboard UI (React + Tailwind)

A clean, interactive, frontend-only finance dashboard built with **React**, **Vite**, and **Tailwind CSS**.

This version is fully end-to-end on frontend, covering all assignment requirements: summary cards, visualizations, transaction management, frontend role simulation, insights, responsive design, and persistent state.

## Features

- Dashboard overview cards:
  - Total Balance
  - Income
  - Expenses
- Time-based visualization:
  - Monthly net flow trend chart (income - expenses)
- Categorical visualization:
  - Expense breakdown donut chart by category
- Transactions section:
  - Date, amount, category, type, note
  - Search (category/note)
  - Filter (type/category)
  - Sort (date/amount)
  - Add/Edit/Delete (admin mode)
- Role-based UI simulation:
  - `Viewer`: read-only behavior
  - `Admin`: can add, edit, delete transactions
- Insights section:
  - Highest spending category
  - Month-over-month net flow comparison
  - Expense-to-income ratio
- Optional enhancements included:
  - Dark mode
  - LocalStorage persistence
  - CSV/JSON export
  - Graceful empty states
  - Responsive layout + subtle animations

## Tech Stack

- React 18
- Vite
- Tailwind CSS

## Project Structure

- `index.html` - Vite root template
- `src/main.jsx` - React app entry
- `src/App.jsx` - Main dashboard page and state composition
- `src/components/*` - Reusable UI components
- `src/utils/finance.js` - Data transforms, filtering, formatting, export helpers
- `src/data/defaultTransactions.js` - Mock seed transactions
- `src/index.css` - Tailwind layers + base styles
- `tailwind.config.js` - Theme extension + dark mode config
- `postcss.config.js` - Tailwind/PostCSS setup

## State Management Approach

State is managed using React hooks (`useState`, `useMemo`, `useEffect`) with derived/computed selectors.

Persistent state in `localStorage` includes:

- Transactions dataset
- Selected role (`viewer` / `admin`)
- Active filters and sorting
- Theme (`light` / `dark`)

## Setup

1. Install dependencies:

```bash
npm install
```

2. Run development server:

```bash
npm run dev
```

3. Open the URL shown in terminal (usually `http://localhost:5173`).

4. Create production build:

```bash
npm run build
```

5. Preview production build:

```bash
npm run preview
```

## Requirement Mapping

1. **Dashboard Overview**: summary cards + monthly trend + category donut.
2. **Transactions Section**: full list + search/filter/sort + CRUD in admin mode.
3. **Basic Role Based UI**: role selector toggles admin actions.
4. **Insights Section**: computed insight cards from current filtered data.
5. **State Management**: centralized page-level state + derived selectors + persistence.
6. **UI/UX Expectations**: responsive, readable, polished, empty-state handling.
# Finance-Dashboard
