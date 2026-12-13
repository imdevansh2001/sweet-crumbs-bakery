import { notFound } from "next/navigation";
import { OrderList } from "@/components/admin/order-list";
import { requireAdmin } from "@/server/admin";
import { db } from "@/server/db";

// Wait for fresh data before showing this page.
export const instant = false;

export default async function AdminCustomer({
  params,
}: PageProps<"/admin/customers/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const customer = await db.user.findUnique({
    where: { id },
    select: {
      name: true,
      email: true,
      orders: { orderBy: { createdAt: "desc" }, take: 50 },
    },
  });
  if (!customer) notFound();

  return (
    <>
      <h1 className="break-words font-display text-4xl font-bold">
        {customer.name}
      </h1>
      <p className="break-words">{customer.email}</p>
      <OrderList orders={customer.orders} />
    </>
  );
}
