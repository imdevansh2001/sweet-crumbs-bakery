import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin/admin-form";
import { OrderTracker } from "@/components/order-tracker";
import { formatOrderDate } from "@/lib/checkout-options";
import { formatPaise } from "@/lib/money";
import {
  getOrderSteps,
  getPaymentLabel,
  getStatusLabel,
} from "@/lib/order-labels";
import { requireAdmin } from "@/server/admin";
import {
  changeOrderStatus,
  markCashPaid,
  markRefunded,
} from "@/server/admin-actions";
import { db } from "@/server/db";

// Wait for fresh data before showing this page.
export const instant = false;

export default async function AdminOrder({
  params,
}: PageProps<"/admin/orders/[orderNumber]">) {
  await requireAdmin();
  const { orderNumber } = await params;
  const order = await db.order.findUnique({
    where: { orderNumber },
    include: { items: true, payments: true },
  });
  if (!order) notFound();

  const isCancelled = order.status === "CANCELLED";
  const steps = getOrderSteps(order.fulfilment);
  const next = isCancelled ? undefined : steps[steps.indexOf(order.status) + 1];
  const canCancel = ["PENDING", "CONFIRMED", "PREPARING"].includes(order.status);
  const address = [
    order.addressLine1,
    order.addressLine2,
    order.city,
    order.state,
    order.pinCode,
  ].filter(Boolean);

  const details = [
    ["Customer", order.customerName],
    ["Phone", order.phone],
    ["Email", order.email],
    ["When", `${formatOrderDate(order.scheduledDate)}, ${order.timeSlot}`],
    [
      order.fulfilment === "PICKUP" ? "Pickup" : "Address",
      order.fulfilment === "PICKUP" ? "From the bakery" : address.join(", "),
    ],
    ["Notes", order.notes ?? "None"],
  ];

  return (
    <>
      <h1 className="font-display text-4xl font-bold">{order.orderNumber}</h1>
      {isCancelled ? (
        <p className="text-error">Cancelled</p>
      ) : (
        <OrderTracker status={order.status} fulfilment={order.fulfilment} />
      )}

      <div className="flex flex-wrap gap-4">
        {next && (
          <AdminForm
            key={next}
            action={changeOrderStatus}
            button={`Change to: ${getStatusLabel(next, order.fulfilment)}`}
          >
            <input type="hidden" name="id" value={order.id} />
            <input type="hidden" name="status" value={next} />
          </AdminForm>
        )}
        {canCancel && (
          <AdminForm
            action={changeOrderStatus}
            button="Cancel order"
            question="Cancel this order? You can’t undo this."
          >
            <input type="hidden" name="id" value={order.id} />
            <input type="hidden" name="status" value="CANCELLED" />
          </AdminForm>
        )}
      </div>

      <dl className="grid gap-4 rounded-2xl bg-beige p-6 sm:grid-cols-2">
        {details.map(([label, value]) => (
          <div key={label}>
            <dt className="font-semibold">{label}</dt>
            <dd className="break-words">{value}</dd>
          </div>
        ))}
      </dl>

      <section className="flex flex-col gap-3">
        <h2 className="font-display text-2xl font-bold">Payment</h2>
        {order.payments.map((payment) => (
          <div key={payment.id} className="flex flex-wrap items-center gap-4">
            <p>
              {formatPaise(payment.amountPaise)},{" "}
              {getPaymentLabel(payment.method, payment.status)}
            </p>
            {payment.method === "CASH_ON_DELIVERY" &&
              payment.status === "PENDING" &&
              !isCancelled && (
                <AdminForm action={markCashPaid} button="Cash received">
                  <input type="hidden" name="id" value={payment.id} />
                </AdminForm>
              )}
            {payment.status === "PAID" && isCancelled && (
              <AdminForm
                action={markRefunded}
                button="I returned the money"
                question="Did you already return the money? This button only records it."
              >
                <input type="hidden" name="id" value={payment.id} />
              </AdminForm>
            )}
          </div>
        ))}
      </section>

      <ul className="flex flex-col gap-3">
        {order.items.map((item) => (
          <li key={item.id} className="rounded-xl border border-beige bg-white p-4">
            <p className="font-semibold">
              {item.productName} × {item.quantity},{" "}
              {formatPaise(item.lineTotalPaise)}
            </p>
            <p>
              {[
                item.variantLabel,
                item.eggType === "EGG" ? "With egg" : "Eggless",
                ...((item.customizations as string[] | null) ?? []),
              ].join(", ")}
            </p>
            {item.cakeMessage && (
              <p className="break-words">Message: {item.cakeMessage}</p>
            )}
            {item.instructions && (
              <p className="break-words">Instructions: {item.instructions}</p>
            )}
          </li>
        ))}
      </ul>
      <p className="text-lg font-bold">
        Subtotal {formatPaise(order.subtotalPaise)}, discount{" "}
        {formatPaise(order.discountPaise)}, delivery{" "}
        {formatPaise(order.deliveryPaise)}, total{" "}
        {formatPaise(order.totalPaise)}
      </p>
    </>
  );
}
