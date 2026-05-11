# Micro-Credit Approval Engine

Production-style full-stack application for evaluating micro-loan applications with a transparent, rule-based scorecard (300–900), automated decisions (Approved / Manual Review / Rejected), and MongoDB-backed configuration.

## Stack

- **Frontend:** React 18, Vite, Tailwind CSS, React Router, Axios, Recharts, React Hot Toast
- **Backend:** Node.js 18+, Express, Mongoose, JWT, Helmet, CORS, rate limiting, Swagger UI
- **Database:** MongoDB

## Prerequisites

- Node.js 18 or newer
- MongoDB 6+ (local or Atlas)

## Quick start

### Install dependencies

From the **project root** (the folder that contains `server/`, `client/`, and `package.json`):

```bash
npm install
```

That installs **both** apps via npm workspaces. Alternatively: `cd server` then `npm install`, and `cd client` then `npm install`.

Convenience scripts from the root: `npm run dev:server`, `npm run dev:client`, `npm run seed`, `npm run build:client`.

### 1. MongoDB

Ensure MongoDB is reachable, for example:

`mongodb://127.0.0.1:27017/micro_credit_engine`

### 2. Backend (`server/`)

```bash
cd server
cp .env.example .env
# Edit .env — set MONGODB_URI and JWT_SECRET
npm install
npm run seed   # optional: demo users + sample applications
npm run dev    # or npm start
```

API base URL defaults to `http://localhost:5000`.

- **Health:** `GET /health`
- **Swagger UI:** `http://localhost:5000/api-docs`

### 3. Frontend (`client/`)

```bash
cd client
cp .env.example .env
# For local dev with Vite proxy, leave VITE_API_URL empty.
# For production build pointing at a remote API, set VITE_API_URL.
npm install
npm run dev
```

Open `http://localhost:5173`.

### 4. Demo credentials (after `npm run seed` in `server/`)

| Role  | Email                     | Password      |
|-------|---------------------------|---------------|
| Admin | `admin@microcredit.demo`  | `Admin12345!` |
| User  | `lender@microcredit.demo` | `Lender12345!`|

## Core API routes

| Method | Path | Description |
|--------|------|-------------|
| POST | `/api/auth/register` | Register lender |
| POST | `/api/auth/login` | JWT login |
| GET | `/api/auth/me` | Current profile |
| POST | `/api/loan/apply` | Evaluate & persist application (auth) |
| GET | `/api/loan/history` | History with `search`, `decision`, `riskCategory` |
| GET | `/api/loan/stats` | Dashboard aggregates |
| GET | `/api/loan/export/csv` | CSV export |
| GET | `/api/loan/:id/report/pdf` | PDF report |
| GET | `/api/rules` | List `RuleConfig` documents |
| PUT | `/api/rules/:id` | Update rules (**admin** only) |

## Business rules (default configuration)

- **Hard reject:** defaults above threshold (default 1), credit history below minimum months (default 6), income below threshold (default 15 000 INR).
- **High risk flag:** DTI above threshold (default 45%) — risk band forced to **High Risk** with explanation; approval still follows score unless a hard reject fired.
- **Score:** starts at 300, adds configurable weights (income tiers, long history, no defaults, low DTI, no existing loans), capped at 900.
- **Risk bands:** Low ≥750, Medium ≥600, else High (before DTI override).
- **Decision:** Approved if score ≥700, Manual Review 600–699, Rejected below 600, unless hard-rejected.

DTI: \((\text{monthlyExpense} / \text{monthlyIncome}) \times 100\).

EMI uses reducing-balance formula with **annual** interest rate from `RuleConfig.annualInterestRate` (default 12%).

## Postman

Import `postman/Micro-Credit-Approval-Engine.postman_collection.json`. Run **Login** to capture `token`; **List rules** stores `ruleId` for admin updates.

## Project layout

```
server/
  config/        # database, swagger
  controllers/
  middleware/
  models/
  routes/
  services/      # rule engine, PDF
  scripts/       # seed + sample data

client/src/
  components/
  context/       # auth + theme
  pages/
  services/      # axios API client
  utils/
```

## Production notes

- Set strong `JWT_SECRET`, restrict `CORS_ORIGIN`, and run behind HTTPS.
- Tune `RATE_LIMIT_MAX` in environment if needed.
- Use `npm run build` in `client/` and serve static assets via CDN or reverse proxy to the API.

## License

MIT — use freely for demos and internal tooling.
