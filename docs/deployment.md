# Going online

The site is not online yet. This is the plan for Vercel.

## Before

1. Put the code on GitHub. Check that `.env` is not included.
2. Create a separate Neon database for the live site, close to India.
3. Set up email for password resets.
4. Run `npm test`, `npm run lint`, `npm run build` and `npm audit`.

## Steps

1. Import the GitHub project in Vercel.
2. Set the Vercel function region close to the database.
3. Add the settings from `.env.example`. Use the live address and new secrets.
4. Set the build command to `npx prisma generate && npm run build`.
5. Run `npx prisma migrate deploy` against the live database before releasing
   code that needs new tables.
6. Deploy.
7. Optional: connect a domain. Vercel provides HTTPS.
8. In Razorpay test mode, add a webhook to `/api/webhooks/razorpay` with the
   events `payment.captured`, `order.paid` and `payment.failed`.

## After

1. Test sign-up, ordering, payment and the dashboard.
2. Check the Vercel logs.
3. Check that Neon backups cover enough days, and practice restoring one.
4. Update packages regularly and run all tests after each update.

Use live Razorpay keys only after every test-mode payment works.
