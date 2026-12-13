import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { getAdmin, requireAdmin } from "@/server/admin";

export const metadata: Metadata = {
  title: "Dashboard | Sweet Crumbs Bakery",
  robots: { index: false },
};

const links = [
  ["Overview", "/admin"],
  ["Orders", "/admin/orders"],
  ["Products", "/admin/products"],
  ["Customers", "/admin/customers"],
  ["Coupons", "/admin/coupons"],
  ["Messages", "/admin/messages"],
];

export default function AdminLayout({ children }: LayoutProps<"/admin">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-10 sm:px-6 lg:px-8">
      <Suspense fallback={<p role="status">Loading…</p>}>
        <AdminOnly>{children}</AdminOnly>
      </Suspense>
    </main>
  );
}

// The pages and actions check again, so this is only the first lock.
async function AdminOnly({ children }: { children: React.ReactNode }) {
  await requireAdmin();
  if (!(await getAdmin())) return null;
  return (
    <>
      <nav aria-label="Dashboard" className="flex flex-wrap gap-6 font-semibold">
        {links.map(([label, href]) => (
          <Link key={href} href={href} className="underline">
            {label}
          </Link>
        ))}
      </nav>
      <Suspense fallback={<p role="status">Loading…</p>}>{children}</Suspense>
    </>
  );
}
