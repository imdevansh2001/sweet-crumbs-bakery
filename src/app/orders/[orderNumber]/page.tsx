import type { Metadata } from "next";
import { notFound, redirect } from "next/navigation";
import { Suspense } from "react";
import { AutoRefresh } from "@/components/auto-refresh";
import { CancelOrderButton } from "@/components/cancel-order-button";
import { OrderTracker } from "@/components/order-tracker";
import { PayButton } from "@/components/pay-button";
import { ButtonLink } from "@/components/ui/button";
import { formatOrderDate } from "@/lib/checkout-options";
import { formatPaise } from "@/lib/money";
import { getPaymentLabel, getStatusLabel } from "@/lib/order-labels";
import { getSession } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = {
  title: "Your order | Sweet Crumbs Bakery",
  robots: { index: false },
};

type OrderProps = Pick<PageProps<"/orders/[orderNumber]">, "params">;

export default function OrderPage({ params }: OrderProps) {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-12">
      <Suspense fallback={<p role="status">Loading your order…</p>}>
        <OrderDetails params={params} />
      </Suspense>
    </main>
  );
}

async function OrderDetails({ params }: OrderProps) {
  const { orderNumber } = await params;
  const session = await getSession();
  if (!session) redirect("/login");

  // Asking for both means nobody can open another customer's order.
  const order = await db.order.findFirst({
    where: { orderNumber, userId: session.user.id },
    include: { items: true, payments: { orderBy: { createdAt: "desc" } } },
  });
  if (!order) notFound();

  const payment = order.payments[0];
  const needsPayment =
    order.status === "PENDING" &&
    payment?.method === "RAZORPAY" &&
    (payment.status === "PENDING" || payment.status === "FAILED");

  const isPaid = order.payments.some((item) => item.status === "PAID");
  const isFinished =
    order.status === "DELIVERED" || order.status === "CANCELLED";

  const address = [
    order.addressLine1,
    order.addressLine2,
    order.city,
    order.state,
    order.pinCode,
  ].filter(Boolean);

  return (
    <>
      <div className="flex flex-col gap-2">
        <h1 className="font-display text-4xl font-bold">
          {order.status === "CANCELLED"
            ? "Order cancelled"
            : needsPayment
              ? "Finish your payment"
              : "Thank you"}
        </h1>
        <p className="text-lg">
          Order number: <strong id="order-number">{order.orderNumber}</strong>
        </p>
      </div>

      {!isFinished && <AutoRefresh />}
      {order.status !== "CANCELLED" && (
        <OrderTracker status={order.status} fulfilment={order.fulfilment} />
      )}
      {needsPayment && <PayButton orderNumber={order.orderNumber} />}
      {order.status === "CANCELLED" && isPaid && (
        <p className="text-error">
          This order was cancelled and your payment was received. Please contact
          us for a refund.
        </p>
      )}

      <dl className="grid gap-4 rounded-2xl bg-beige p-6 sm:grid-cols-2">
        <div>
          <dt className="font-semibold">Order status</dt>
          <dd id="order-status">
            {getStatusLabel(order.status, order.fulfilment)}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Payment</dt>
          <dd>
            {payment
              ? getPaymentLabel(payment.method, payment.status)
              : "none"}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">Date and time</dt>
          <dd>
            {formatOrderDate(order.scheduledDate)}, {order.timeSlot}
          </dd>
        </div>
        <div>
          <dt className="font-semibold">
            {order.fulfilment === "PICKUP" ? "Pickup" : "Delivery address"}
          </dt>
          <dd className="break-words">
            {order.fulfilment === "PICKUP"
              ? "From the bakery"
              : address.join(", ")}
          </dd>
        </div>
      </dl>

      <ul className="flex flex-col gap-4">
        {order.items.map((item) => (
          <li
            key={item.id}
            className="flex justify-between gap-4 border-b border-beige pb-4"
          >
            <div className="min-w-0">
              <p className="font-semibold">
                {item.productName} × {item.quantity}
              </p>
              <p className="text-mocha">
                {[
                  item.variantLabel,
                  item.eggType === "EGG" ? "With egg" : "Eggless",
                  ...(item.customizations as string[]),
                ].join(", ")}
              </p>
              {item.cakeMessage && (
                <p className="break-words">Message: {item.cakeMessage}</p>
              )}
              {item.instructions && (
                <p className="break-words">Instructions: {item.instructions}</p>
              )}
            </div>
            <p>{formatPaise(item.lineTotalPaise)}</p>
          </li>
        ))}
      </ul>

      <dl className="flex flex-col gap-2">
        {[
          ["Subtotal", formatPaise(order.subtotalPaise)],
          ["Discount", `−${formatPaise(order.discountPaise)}`],
          ["Delivery", formatPaise(order.deliveryPaise)],
          ["Total", formatPaise(order.totalPaise)],
        ].map(([label, value]) => (
          <div key={label} className="flex justify-between gap-4 last:font-bold">
            <dt>{label}</dt>
            <dd>{value}</dd>
          </div>
        ))}
      </dl>

      {order.status === "PENDING" && !isPaid && (
        <CancelOrderButton orderNumber={order.orderNumber} />
      )}
      <ButtonLink href="/account" className="self-start">
        See all orders
      </ButtonLink>
    </>
  );
}
