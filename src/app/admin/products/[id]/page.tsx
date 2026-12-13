import { notFound } from "next/navigation";
import { AdminForm } from "@/components/admin/admin-form";
import {
  AdminCheckbox,
  AdminInput,
  AdminSelect,
} from "@/components/admin/fields";
import { ProductFields } from "@/components/admin/product-fields";
import { requireAdmin } from "@/server/admin";
import {
  changeStock,
  deleteProduct,
  saveCustomization,
  saveProduct,
  saveVariant,
} from "@/server/admin-actions";
import { db } from "@/server/db";

const box = "flex flex-col gap-4 rounded-2xl border border-beige bg-white p-5";
const row = "grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-5";

// Wait for fresh data before showing this page.
export const instant = false;

export default async function EditProduct({
  params,
}: PageProps<"/admin/products/[id]">) {
  await requireAdmin();
  const { id } = await params;
  const [product, categories] = await Promise.all([
    db.product.findUnique({
      where: { id },
      include: {
        variants: { orderBy: { pricePaise: "asc" } },
        customizations: { orderBy: [{ group: "asc" }, { extraPaise: "asc" }] },
      },
    }),
    db.category.findMany({ orderBy: { sortOrder: "asc" } }),
  ]);
  if (!product) notFound();

  return (
    <>
      <h1 className="font-display text-4xl font-bold">{product.name}</h1>
      {product.variants.length === 0 && (
        <p className="text-error">Add a size and price to show this product.</p>
      )}

      <AdminForm
        action={saveProduct}
        button="Save product"
        className="flex max-w-xl flex-col gap-5"
      >
        <input type="hidden" name="id" value={product.id} />
        <ProductFields categories={categories} product={product} />
      </AdminForm>

      <h2 className="font-display text-2xl font-bold">Sizes, prices and stock</h2>
      {product.variants.map((variant) => (
        <div key={variant.id} className={box}>
          <AdminForm action={saveVariant} button="Save size" className={row}>
            <input type="hidden" name="id" value={variant.id} />
            <VariantFields variant={variant} />
          </AdminForm>
          <p className="font-semibold">Stock now: {variant.stock}</p>
          <AdminForm action={changeStock} button="Change stock" clearAfter>
            <input type="hidden" name="id" value={variant.id} />
            <AdminInput label="Add or remove (10 or -2)" name="change" required />
          </AdminForm>
        </div>
      ))}
      <div className={box}>
        <AdminForm action={saveVariant} button="Add size" className={row} clearAfter>
          <input type="hidden" name="productId" value={product.id} />
          <VariantFields />
        </AdminForm>
      </div>

      <h2 className="font-display text-2xl font-bold">Extra choices</h2>
      {product.customizations.map((choice) => (
        <div key={choice.id} className={box}>
          <AdminForm action={saveCustomization} button="Save choice" className={row}>
            <input type="hidden" name="id" value={choice.id} />
            <ChoiceFields choice={choice} />
          </AdminForm>
        </div>
      ))}
      <div className={box}>
        <AdminForm action={saveCustomization} button="Add choice" className={row} clearAfter>
          <input type="hidden" name="productId" value={product.id} />
          <ChoiceFields />
        </AdminForm>
      </div>

      <AdminForm
        action={deleteProduct}
        button="Delete product"
        question={`Delete ${product.name}? You can’t undo this.`}
      >
        <input type="hidden" name="id" value={product.id} />
      </AdminForm>
    </>
  );
}

type VariantFieldsProps = {
  variant?: {
    label: string;
    eggType: string;
    pricePaise: number;
    isActive: boolean;
  };
};

function VariantFields({ variant }: VariantFieldsProps) {
  return (
    <>
      <AdminInput label="Size" name="label" defaultValue={variant?.label} maxLength={40} required />
      <AdminSelect label="Type" name="eggType" defaultValue={variant?.eggType}>
        <option value="EGGLESS">Eggless</option>
        <option value="EGG">With egg</option>
      </AdminSelect>
      <AdminInput label="Price (₹)" name="price" inputMode="decimal" defaultValue={variant && variant.pricePaise / 100} required />
      <AdminCheckbox label="For sale" name="isActive" defaultChecked={variant?.isActive ?? true} />
    </>
  );
}

type ChoiceFieldsProps = {
  choice?: {
    group: string;
    label: string;
    extraPaise: number;
    isActive: boolean;
  };
};

function ChoiceFields({ choice }: ChoiceFieldsProps) {
  return (
    <>
      <AdminInput label="Group, such as Flavor" name="group" defaultValue={choice?.group} maxLength={40} required />
      <AdminInput label="Choice" name="label" defaultValue={choice?.label} maxLength={60} required />
      <AdminInput label="Extra price (₹)" name="extra" inputMode="decimal" defaultValue={choice ? choice.extraPaise / 100 : 0} required />
      <AdminCheckbox label="For sale" name="isActive" defaultChecked={choice?.isActive ?? true} />
    </>
  );
}
