# VAULT — Finance OS

A clean, interactive finance dashboard built with React + Recharts.

## Tech Stack
- React 18 (Vite)
- Recharts (charts)
- Pure inline styles (no CSS framework)

## Features
- **Dashboard** — Balance, Income, Expenses, Savings Rate cards; Area chart, Donut chart, Bar chart
- **Transactions** — Search, filter by category/type, sort by date/amount, Edit & Delete
- **Insights** — Category breakdown, MoM comparison, smart observations
- **Role-Based UI** — Toggle Viewer/Admin in sidebar. Admin can add, edit, delete transactions. Viewer is read-only.
- **CSV Export** — Download filtered transactions
- **30 mock transactions** across Jan–Mar 2026

## Setup & Run

\`\`\`bash
npm install
npm run dev
\`\`\`

Open http://localhost:5173

## Role Switching
Use the **Viewer / Admin** toggle in the bottom-left sidebar to switch roles.
- **Viewer** — read-only, no action buttons
- **Admin** — can add, edit, delete transactions

## State Management
All state lives in the root `App` component via `useState` + `useMemo`. No external state library needed given the scope.