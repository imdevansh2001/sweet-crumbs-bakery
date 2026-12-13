# Progress

| Phase | Work | State |
| --- | --- | --- |
| 1 | Project setup | Done |
| 2 | Git and GitHub | Waiting: Git name and email |
| 3 | Design | Done |
| 4 | Home page | Done |
| 5 | Database | Done |
| 6 | Shop and products | Done |
| 7 | Cart | Done |
| 8 | Accounts | Done; real reset emails waiting |
| 9 | Checkout and coupons | Done |
| 10 | Razorpay | Code done; real test keys waiting |
| 11 | Order tracking | Done |
| 12 | Dashboard | Done; photo uploads waiting |
| 13 | Information pages | Done |
| 14 | Security, speed and search | Done |
| 15 | Tests and documents | Done, except what waits above |
| 16 | Going online | Not started |

## Problems solved

| Problem | Fix |
| --- | --- |
| Style changes did not appear | Switched to `@tailwindcss/postcss` |
| Forms could put details in the address | Forms use POST and wait until ready |
| Database security warning | `sslmode=verify-full` |
| Unsafe package used by Prisma | Pinned a fixed `effect` version |

## Still unexplained

- One test order stopped at "Place order" once. It did not happen again.
- "CLOSED writable stream" errors in the development version only, so far.
