import Link from "next/link";
import { AdminInput } from "@/components/admin/fields";
import { Button } from "@/components/ui/button";
import { requireAdmin } from "@/server/admin";
import { db } from "@/server/db";

// Wait for fresh data before showing this page.
export const instant = false;

export default async function AdminCustomers({
  searchParams,
}: PageProps<"/admin/customers">) {
  await requireAdmin();
  const { q } = await searchParams;
  const search = (Array.isArray(q) ? q[0] : (q ?? "")).trim().slice(0, 80);
  const contains = { contains: search, mode: "insensitive" as const };

  // Only the details needed here. Login details are never read.
  const customers = await db.user.findMany({
    where: {
      role: "CUSTOMER",
      OR: search ? [{ name: contains }, { email: contains }] : undefined,
    },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      id: true,
      name: true,
      email: true,
      _count: { select: { orders: true } },
    },
  });

  return (
    <>
      <h1 className="font-display text-4xl font-bold">Customers</h1>
      <form className="flex flex-wrap items-end gap-4">
        <AdminInput label="Name or email" name="q" defaultValue={search} />
        <Button type="submit">Search</Button>
      </form>
      <p>Shows the newest 50. Search to find others.</p>
      {customers.length === 0 && <p>No customers found.</p>}
      <ul className="flex flex-col gap-3">
        {customers.map((customer) => (
          <li
            key={customer.id}
            className="grid gap-2 rounded-xl border border-beige bg-white p-4 sm:grid-cols-3"
          >
            <Link
              href={`/admin/customers/${customer.id}`}
              className="break-words font-semibold underline"
            >
              {customer.name}
            </Link>
            <span className="break-words">{customer.email}</span>
            <span>Orders: {customer._count.orders}</span>
          </li>
        ))}
      </ul>
    </>
  );
}
