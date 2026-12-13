import type { Metadata } from "next";
import Link from "next/link";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { LogoutButton } from "@/components/logout-button";
import { ButtonLink } from "@/components/ui/button";
import { formatPaise } from "@/lib/money";
import { getStatusLabel } from "@/lib/order-labels";
import { getSession } from "@/server/auth";
import { db } from "@/server/db";

export const metadata: Metadata = {
  title: "Account | Sweet Crumbs Bakery",
  robots: { index: false },
};

export default function AccountPage() {
  return (
    <main className="mx-auto flex w-full max-w-3xl flex-1 flex-col gap-8 px-4 py-12">
      <h1 className="font-display text-4xl font-bold">Your account</h1>
      <Suspense fallback={<p role="status">Loading your account…</p>}>
        <AccountDetails />
      </Suspense>
    </main>
  );
}

const dateFormat = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeZone: "Asia/Kolkata",
});

async function AccountDetails() {
  const session = await getSession();
  if (!session) redirect("/login");

  // Only this customer's own orders.
  const orders = await db.order.findMany({
    where: { userId: session.user.id },
    orderBy: { createdAt: "desc" },
    take: 50,
    select: {
      orderNumber: true,
      status: true,
      fulfilment: true,
      totalPaise: true,
      createdAt: true,
    },
  });

  return (
    <>
      <dl className="flex flex-col gap-3 rounded-2xl bg-beige p-6">
        <div>
          <dt className="font-semibold">Name</dt>
          <dd className="break-words">{session.user.name}</dd>
        </div>
        <div>
          <dt className="font-semibold">Email</dt>
          <dd className="break-words">{session.user.email}</dd>
        </div>
      </dl>

      <section className="flex flex-col items-start gap-4">
        <h2 className="font-display text-2xl font-bold">Your orders</h2>
        {orders.length === 0 ? (
          <>
            <p>You have no orders yet.</p>
            <ButtonLink href="/shop">Go to the shop</ButtonLink>
          </>
        ) : (
          <ul className="flex w-full flex-col gap-3">
            {orders.map((order) => (
              <li
                key={order.orderNumber}
                className="flex flex-wrap justify-between gap-4 rounded-xl border border-beige bg-white p-4"
              >
                <Link
                  href={`/orders/${order.orderNumber}`}
                  className="font-semibold underline"
                >
                  {order.orderNumber}
                </Link>
                <span>{dateFormat.format(order.createdAt)}</span>
                <span>{getStatusLabel(order.status, order.fulfilment)}</span>
                <span>{formatPaise(order.totalPaise)}</span>
              </li>
            ))}
          </ul>
        )}
      </section>

      {session.user.role === "ADMIN" && (
        <ButtonLink href="/admin" className="self-start">
          Open the dashboard
        </ButtonLink>
      )}
      <LogoutButton />
    </>
  );
}
