import Link from "next/link";
import { formatOrderDate } from "@/lib/checkout-options";
import { formatPaise } from "@/lib/money";
import {
  getStatusLabel,
  type Fulfilment,
  type OrderStatus,
} from "@/lib/order-labels";

type OrderRow = {
  orderNumber: string;
  customerName: string;
  status: OrderStatus;
  fulfilment: Fulfilment;
  scheduledDate: Date;
  totalPaise: number;
};

export function OrderList({ orders }: { orders: OrderRow[] }) {
  if (orders.length === 0) return <p>No orders found.</p>;
  return (
    <ul className="flex flex-col gap-3">
      {orders.map((order) => (
        <li
          key={order.orderNumber}
          className="grid gap-2 rounded-xl border border-beige bg-white p-4 sm:grid-cols-5"
        >
          <Link
            href={`/admin/orders/${order.orderNumber}`}
            className="font-semibold underline"
          >
            {order.orderNumber}
          </Link>
          <span className="break-words">{order.customerName}</span>
          <span>{formatOrderDate(order.scheduledDate)}</span>
          <span>{getStatusLabel(order.status, order.fulfilment)}</span>
          <span>{formatPaise(order.totalPaise)}</span>
        </li>
      ))}
    </ul>
  );
}
