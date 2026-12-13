import { AdminForm } from "@/components/admin/admin-form";
import { ProductFields } from "@/components/admin/product-fields";
import { requireAdmin } from "@/server/admin";
import { saveProduct } from "@/server/admin-actions";
import { db } from "@/server/db";

// Wait for fresh data before showing this page.
export const instant = false;

export default async function NewProduct() {
  await requireAdmin();
  const categories = await db.category.findMany({ orderBy: { sortOrder: "asc" } });
  return (
    <>
      <h1 className="font-display text-4xl font-bold">Add a product</h1>
      <p>After this, you can add sizes and prices.</p>
      <AdminForm
        action={saveProduct}
        button="Add product"
        className="flex max-w-xl flex-col gap-5"
        goToProduct
      >
        <ProductFields categories={categories} />
      </AdminForm>
    </>
  );
}
