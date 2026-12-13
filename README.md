# Sweet Crumbs Bakery

A full-stack bakery shop for a sample business in Pune, India. Customers can
order cakes and treats. The owner manages the shop from a dashboard.

This is a portfolio project. The products, reviews and contact details are
samples.

## Features

- Shop with search, filters, sorting and product choices
- Cart, coupons, delivery by PIN code, and pickup
- Accounts, password reset, order history and order tracking
- Cash orders, and Razorpay payments (tested with a simulated Razorpay so far)
- Owner dashboard for orders, products, stock, customers, coupons and messages

## Built with

| Part | Tool |
| --- | --- |
| Pages and server | Next.js 16, React 19, TypeScript |
| Design | Tailwind CSS 4 |
| Database | PostgreSQL (Neon) with Prisma 7 |
| Login | Better Auth |
| Input checks | Zod |
| Tests | Vitest, Testing Library |

## Run it

You need Node.js 22.18+, 24.11+ or 26+, and a PostgreSQL database.

1. Run `npm install`.
2. Copy `.env.example` to `.env` and fill it in.
3. Run `npx prisma generate`.
4. Run `npx prisma migrate deploy` to create the tables.
5. Run `npx prisma db seed` to add sample products.
6. Run `npm run dev` and open http://localhost:3000.

In Windows PowerShell, use `npm.cmd` and `npx.cmd` if scripts are blocked.

### Become the owner

Register on the website, then run:

    npm run make-admin -- your-email@example.com

Open http://localhost:3000/admin.

## Settings

| Name in `.env` | Needed? | Use |
| --- | --- | --- |
| `DATABASE_URL` | Yes | Database address, with `sslmode=verify-full` |
| `BETTER_AUTH_SECRET` | Yes | Random login secret, 32+ characters |
| `BETTER_AUTH_URL` | Yes | Address of the site |
| `SITE_URL` | Online | Address used for search engines |
| `RAZORPAY_KEY_ID` | No | Razorpay public key |
| `RAZORPAY_KEY_SECRET` | No | Razorpay secret key |
| `RAZORPAY_WEBHOOK_SECRET` | No | Checks messages from Razorpay |

Never commit `.env`.

## Commands

| Command | Use |
| --- | --- |
| `npm run dev` | Start while developing |
| `npm test` | Run the automatic tests |
| `npm run lint` | Look for code mistakes |
| `npm run build` | Make the finished version |
| `npm start` | Run the finished version |

## Folders

| Folder | Holds |
| --- | --- |
| `src/app` | Pages and web routes |
| `src/components` | Reusable parts of pages |
| `src/server` | Private code: prices, orders, login |
| `src/lib` | Shared helpers and input rules |
| `prisma` | Database design, changes and sample data |
| `tests` | Automatic tests |

## Safety choices

- The server works out every price. Prices from the browser are ignored.
- Orders and stock change together in one database transaction.
- Old orders keep the prices from the day they were placed.
- Customers can read only their own orders.
- Every owner action checks the owner's role on the server.
- Payments count only after the server checks them with Razorpay.

## Not finished

- Password reset emails. In development, the link appears in the terminal.
- Product photo uploads. Drawings are used for now.
- A test with real Razorpay test keys.

More: [web routes](docs/api.md), [going online](docs/deployment.md),
[progress](docs/progress.md).
