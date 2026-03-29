# Budget Sage Tracker

Welcome to **Budget Sage**, a clean, simple, and intuitive web app to help you track your income and expenses.

Built with **HTML**, **CSS**, and **Vanilla JavaScript** — no frameworks, no build tools, just open the file and go.

---

![HTML](https://img.shields.io/badge/HTML-5-orange)
![CSS](https://img.shields.io/badge/CSS-3-blue)
![JavaScript](https://img.shields.io/badge/JavaScript-ES6-yellow)
![localStorage](https://img.shields.io/badge/localStorage-active-success)
![Status](https://img.shields.io/badge/status-in%20progress-blue)
![License](https://img.shields.io/badge/license-MIT-lightgrey)

---

## Features

- Add transactions (income or expenses)
- Edit transactions in-place
- Delete individual entries (with confirmation)
- Category tagging (Food, Housing, Transport, Health, Entertainment, Salary, Other)
- Persistent storage using `localStorage`
- Live summary of Total Income, Expenses, and Balance
- Pie chart (Chart.js) — Income vs Expenses with percentage tooltips
- Toast notifications for actions
- Responsive layout (desktop, tablet, mobile)
- Accessible form labels and ARIA attributes

---

## Tech Stack

| Tech           | Use                                |
|----------------|------------------------------------|
| HTML           | Page structure                     |
| CSS            | Styling and layout                 |
| JavaScript     | Logic and functionality            |
| localStorage   | Data persistence (no backend yet)  |
| Chart.js       | Data visualization                 |

---

## Data Structure

Transactions are stored as an array of objects:

```js
{
  id: "lf3k2abc9x",          // unique ID (timestamp + random)
  description: "Grocery run",
  amount: 75.50,
  type: "expense",           // "income" | "expense"
  category: "Food",
  date: "2026-03-29"
}
```

## How to Run

1. Clone this repo
2. Open `index.html` in your browser
3. Start tracking your transactions!

## Roadmap

- [ ] Add collapsible Loans section
- [ ] Dark/light theme switcher
- [ ] Filter/search transactions by type, category, or date
- [ ] CSV export
- [ ] Connect to backend (Node.js + MongoDB or Firebase)
- [ ] GitHub Pages deployment
