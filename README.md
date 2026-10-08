# SmartFinance – Personal Finance Dashboard

A full-stack web application to track income and expenses, manage monthly budgets, and understand spending through analytics and charts.

**Live demo:** _coming soon_

## Features

- User registration and login with JWT authentication and bcrypt password hashing
- Add, edit, and delete transactions (income and expenses) with categories and dates
- Summary cards for total income, expenses, balance, and number of transactions
- Monthly budget management by category
- Charts: expenses by category, income vs expenses, and a six-month financial trend
- Current month analysis with monthly balance, highest expense, and savings rate
- Export transactions to CSV

## Tech Stack

- **Frontend:** React, Vite, Recharts
- **Backend:** Node.js, Express, JWT, bcrypt
- **Database:** PostgreSQL

## Project Structure

```
SmartFinance/
├── backend/    # Express REST API
└── frontend/   # React + Vite app
```

## API Overview

| Method | Endpoint | Description |
|---|---|---|
| POST | `/auth/register` | Create an account |
| POST | `/auth/login` | Log in and receive a JWT |
| GET / POST | `/transactions` | List or add transactions |
| PUT / DELETE | `/transactions/:id` | Update or delete a transaction |
| GET / POST | `/budgets` | List or add budgets |
| PUT / DELETE | `/budgets/:id` | Update or delete a budget |

Transaction and budget routes require an `Authorization: Bearer <token>` header.

## Run Locally

1. Clone the repo and create a PostgreSQL database with `users`, `transactions`, and `budgets` tables.
2. Backend:
```
   cd backend
   npm install
```
   Copy `.env.example` to `.env`, fill in your database and `JWT_SECRET` values, then run `npm start`.
3. Frontend:
```
   cd frontend
   npm install
   npm run dev
```
   Open http://localhost:5173. To point the frontend at a different API, set `VITE_API_URL`.

## Author

Adarsh Kumar – [GitHub](https://github.com/adarshshroff13-ai)
