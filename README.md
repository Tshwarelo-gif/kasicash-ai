# KasiCash AI

### Know your numbers. Grow your business.

KasiCash AI is a financial management web application designed to help South African small businesses and entrepreneurs monitor their finances, manage business information and gain insights into their financial performance.

The project aims to make financial management more accessible through a simple, intuitive and scalable platform, with AI-powered financial insights planned for future development.

## 1. The Problem

Many small businesses struggle to maintain accurate financial records, monitor income and expenses, track unpaid invoices and understand their financial performance.

Limited access to simple and affordable financial management tools can make it difficult for business owners to make informed financial decisions.

## 2. The Solution

KasiCash AI aims to provide a central platform where small business owners can manage financial information, monitor business performance and, in future iterations, receive AI-powered financial insights.

The platform is designed with accessibility, usability and the needs of South African small businesses in mind.

## 3. Current Features

The current MVP includes:

- User registration and login.
- Supabase authentication and session management.
- Business registration interface.
- Business dashboard interface.
- Financial summary cards.
- Income and expense presentation.
- Invoice overview interface.
- Financial chart visualisation.
- Illustrative AI financial insight card.
- User logout functionality.
- Financial profit calculation utility.
- Automated financial calculation tests.

**Development status:** Some dashboard figures, transactions, invoices and AI insights still use demonstration data. Complete live financial workflows and database persistence are still being developed.

## 4. Technology Stack

| Technology | Purpose |
|---|---|
| React | Frontend user interface |
| TypeScript | Type safety and application development |
| Vite | Development server and production build |
| Tailwind CSS | Styling and responsive layouts |
| Supabase | Authentication and PostgreSQL database |
| Recharts | Financial data visualisation |
| Lucide React | Interface icons |
| Vitest | Automated testing |
| React Testing Library | Component testing tools |
| Git and GitHub | Version control |
| GitHub Actions | Continuous integration (CI) |

## 5. Project Structure

```text
kasicash-ai/
├── .github/
│   └── workflows/
│       └── ci.yml
├── docs/
│   ├── designs/
│   └── PRD.md
├── src/
│   ├── lib/
│   │   └── supabase.ts
│   ├── test/
│   │   └── setup.ts
│   ├── utils/
│   │   ├── finance.ts
│   │   └── finance.test.ts
│   ├── App.tsx
│   └── index.css
├── BUSINESS.md
├── IMPLEMENTATION_PLAN.md
├── README.md
├── package.json
└── vite.config.ts
```

## 6. Getting Started

### Prerequisites

- Node.js 24 or compatible supported version
- npm
- Git
- A Supabase project

### Clone the repository

```bash
git clone https://github.com/Tshwarelo-gif/kasicash-ai.git
cd kasicash-ai
```

### Install dependencies

```bash
npm install
```

### Configure environment variables

Create a `.env.local` file in the project root.

Add your Supabase project credentials:

```env
VITE_SUPABASE_URL=your_supabase_project_url
VITE_SUPABASE_ANON_KEY=your_supabase_publishable_or_anon_key
```

Use the public client key expected by your Supabase project configuration.

**Security:** Never expose your Supabase service-role key or secret key in frontend code or commit private credentials to GitHub.

### Start the development server

```bash
npm run dev
```

Open the local URL displayed in your terminal, usually:

```text
http://localhost:5173
```

## 7. Available Commands

| Command | Description |
|---|---|
| `npm run dev` | Start the development server |
| `npm run build` | Run TypeScript checks and build the application |
| `npm run lint` | Run ESLint |
| `npm run test -- --run` | Execute automated tests |
| `npm run preview` | Preview the production build |

## 8. Automated Testing and Continuous Integration

KasiCash AI uses Vitest for automated testing.

The current test suite includes financial calculation tests covering:

- Correct profit calculations.
- Break-even situations.
- Negative profit when expenses exceed income.

Run the tests locally:

```bash
npm run test -- --run
```

### GitHub Actions

The project includes a GitHub Actions workflow located at:

```text
.github/workflows/ci.yml
```

The workflow automatically runs when code is pushed to the `main` branch or a pull request targets `main`.

Automated checks include:

1. Repository checkout.
2. Node.js setup.
3. Dependency installation.
4. ESLint checks.
5. Automated tests.
6. Production build.

The initial GitHub Actions workflow completed successfully.

## 9. Database and Backend

KasiCash AI uses Supabase for authentication and PostgreSQL database storage.

The configured database includes tables for:

- User profiles.
- Businesses.
- Business members.
- Transactions.
- Invoices.
- Invoice items.
- AI insights.
- Subscriptions.

Row Level Security (RLS) is enabled on the configured database tables.

**Backend development status:** Business registration and complete financial data persistence still require further verification and development. Database policies and access permissions must be fully tested before production use.

A fresh installation requires the corresponding Supabase database schema, RLS policies and authentication configuration.

## 10. Development Roadmap

### Implemented

- React and TypeScript application setup.
- Supabase client configuration.
- User registration and login.
- Authentication session handling.
- Logout functionality.
- Business registration interface.
- Dashboard interface and chart visualisation.
- Financial calculation utility.
- Automated financial calculation tests.
- ESLint configuration.
- Production build configuration.
- GitHub Actions CI workflow.

### In Progress

- Complete business registration and database persistence.
- Loading and displaying existing business information.
- Persisting and retrieving actual financial transactions.
- Transaction creation, editing and deletion.
- Complete invoice management.
- Live financial calculations from database records.
- Full database security and access-policy review.
- Expanded application-level automated tests.

### Future Development

- AI-powered financial insights.
- Advanced financial reporting.
- Cash-flow analysis.
- Improved invoice management.
- Business performance monitoring.
- Additional user roles and permissions.

## 11. Deployment

The application is deployed through Vercel.

**Live application:** https://kasicash-ai.vercel.app/

**GitHub repository:** https://github.com/Tshwarelo-gif/kasicash-ai

## 12. Project Vision

KasiCash AI aims to empower South African small businesses with accessible financial management tools that make it easier to understand their numbers, manage their finances and make informed business decisions.

**KasiCash AI — Know your numbers. Grow your business.**