import Link from "next/link";
import { AdminInput, AdminSelect } from "@/components/admin/fields";
import { OrderList } from "@/components/admin/order-list";
import { Button } from "@/components/ui/button";
import { getStatusLabel, type OrderStatus } from "@/lib/order-labels";
import { requireAdmin } from "@/server/admin";
import { db } from "@/server/db";

const statuses: OrderStatus[] = [
  "PENDING",
  "CONFIRMED",
  "PREPARING",
  "READY_FOR_PICKUP",
  "OUT_FOR_DELIVERY",
  "DELIVERED",
  "CANCELLED",
];
const pageSize = 20;
const one = (value: string | string[] | undefined) =>
  (Array.isArray(value) ? value[0] : value) ?? "";

// Wait for fresh data before showing this page.
export const instant = false;

export default async function AdminOrders({
  searchParams,
}: PageProps<"/admin/orders">) {
  await requireAdmin();
  const params = await searchParams;
  const search = one(params.q).trim().slice(0, 80);
  const status = statuses.find((item) => item === one(params.status));
  const page = Math.max(1, Number.parseInt(one(params.page), 10) || 1);
  const contains = { contains: search, mode: "insensitive" as const };

  const orders = await db.order.findMany({
    where: {
      status,
      OR: search
        ? [
            { orderNumber: contains },
            { customerName: contains },
            { phone: contains },
            { email: contains },
          ]
        : undefined,
    },
    orderBy: { createdAt: "desc" },
    skip: (Math.min(page, 1000) - 1) * pageSize,
    take: pageSize + 1,
  });
  const link = (number: number) =>
    `/admin/orders?${new URLSearchParams({ q: search, status: status ?? "", page: String(number) })}`;

  return (
    <>
      <h1 className="font-display text-4xl font-bold">Orders</h1>
      <form className="grid items-end gap-4 sm:grid-cols-3">
        <AdminInput label="Order number, name, phone or email" name="q" defaultValue={search} />
        <AdminSelect label="Status" name="status" defaultValue={status ?? ""}>
          <option value="">All</option>
          {statuses.map((item) => (
            <option key={item} value={item}>
              {getStatusLabel(item, "DELIVERY")}
            </option>
          ))}
        </AdminSelect>
        <Button type="submit">Show orders</Button>
      </form>
      <OrderList orders={orders.slice(0, pageSize)} />
      <nav aria-label="Pages" className="flex gap-6">
        {page > 1 && <Link href={link(page - 1)}>Previous</Link>}
        {orders.length > pageSize && <Link href={link(page + 1)}>Next</Link>}
      </nav>
    </>
  );
}
