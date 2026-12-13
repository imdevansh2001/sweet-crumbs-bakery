# Web routes and server actions

## Web routes

| Route | Method | Use |
| --- | --- | --- |
| `/api/auth/*` | GET, POST | Better Auth: sign-up, login, logout, password reset |
| `/api/webhooks/razorpay` | POST | Payment messages from Razorpay |

Login routes have rate limits stored in the database.

### Razorpay webhook

The `x-razorpay-signature` header must match the HMAC-SHA256 of the raw body,
made with `RAZORPAY_WEBHOOK_SECRET`.

| Answer | Meaning |
| --- | --- |
| 200 | Handled or safely ignored |
| 400 | The message can't be read |
| 401 | Wrong signature |
| 500 | Temporary problem; Razorpay should retry |
| 503 | The webhook secret is not set |

Handled events: `payment.captured`, `order.paid`, `payment.failed`. Repeated
events are safe.

## Server actions

Pages call these functions directly. Each one checks its input with Zod and
returns `ok` and `message`, unless noted.

| File in `src/server` | Actions | Who |
| --- | --- | --- |
| `cart-actions.ts` | `addToCart`, `changeQuantity`, `removeItem` | Visitor, own cart |
| `checkout-actions.ts` | `getQuote` (returns a total or `null`), `placeOrder` (returns an order number) | Logged-in customer |
| `payment-actions.ts` | `startPayment`, `verifyPayment` | Owner of the order |
| `order-actions.ts` | `cancelOrder` | Owner of the order |
| `contact-actions.ts` | `sendMessage` | Anyone, limited |
| `admin-actions.ts` | Products, stock, coupons, orders, messages | Bakery owner |
