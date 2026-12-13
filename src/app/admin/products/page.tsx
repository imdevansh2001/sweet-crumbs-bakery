import Link from "next/link";
import { AdminForm } from "@/components/admin/admin-form";
import { AdminInput } from "@/components/admin/fields";
import { ButtonLink } from "@/components/ui/button";
import { requireAdmin } from "@/server/admin";
import { deleteCategory, saveCategory } from "@/server/admin-actions";
import { db } from "@/server/db";

// Wait for fresh data before showing this page.
export const instant = false;

export default async function AdminProducts() {
  await requireAdmin();
  const [products, categories] = await Promise.all([
    db.product.findMany({
      orderBy: { name: "asc" },
      include: { category: true, variants: { select: { stock: true } } },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);

  return (
    <>
      <h1 className="font-display text-4xl font-bold">Products</h1>
      <ButtonLink href="/admin/products/new" className="self-start">
        Add a product
      </ButtonLink>
      <ul className="flex flex-col gap-3">
        {products.map((product) => (
          <li
            key={product.id}
            className="grid gap-2 rounded-xl border border-beige bg-white p-4 sm:grid-cols-4"
          >
            <Link
              href={`/admin/products/${product.id}`}
              className="font-semibold underline"
            >
              {product.name}
            </Link>
            <span>{product.category.name}</span>
            <span>
              Stock:{" "}
              {product.variants.reduce((total, item) => total + item.stock, 0)}
            </span>
            <span>{product.isActive ? "In the shop" : "Hidden"}</span>
          </li>
        ))}
      </ul>

      <h2 className="font-display text-2xl font-bold">Categories</h2>
      <ul className="flex flex-col gap-4">
        {categories.map((category) => (
          <li key={category.id} className="flex flex-wrap items-end gap-4">
            <AdminForm action={saveCategory} button="Save">
              <input type="hidden" name="id" value={category.id} />
              <AdminInput label="Name" name="name" defaultValue={category.name} maxLength={40} required />
            </AdminForm>
            <AdminForm
              action={deleteCategory}
              button="Delete"
              question={`Delete ${category.name}?`}
            >
              <input type="hidden" name="id" value={category.id} />
            </AdminForm>
          </li>
        ))}
      </ul>
      <AdminForm action={saveCategory} button="Add category" clearAfter>
        <AdminInput label="New category" name="name" maxLength={40} required />
      </AdminForm>
    </>
  );
}
