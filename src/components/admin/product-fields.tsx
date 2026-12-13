import {
  AdminCheckbox,
  AdminInput,
  AdminSelect,
  AdminTextArea,
} from "@/components/admin/fields";

type ProductFieldsProps = {
  categories: { id: string; name: string }[];
  product?: {
    name: string;
    categoryId: string;
    description: string;
    ingredients: string;
    allergens: string;
    isActive: boolean;
    isFeatured: boolean;
  };
};

export function ProductFields({ categories, product }: ProductFieldsProps) {
  return (
    <>
      <AdminInput label="Name" name="name" defaultValue={product?.name} maxLength={80} required />
      <AdminSelect label="Category" name="categoryId" defaultValue={product?.categoryId}>
        {categories.map((category) => (
          <option key={category.id} value={category.id}>
            {category.name}
          </option>
        ))}
      </AdminSelect>
      <AdminTextArea label="Description" name="description" defaultValue={product?.description} maxLength={500} required />
      <AdminTextArea label="Ingredients" name="ingredients" defaultValue={product?.ingredients} maxLength={500} required />
      <AdminTextArea label="Allergens" name="allergens" defaultValue={product?.allergens} maxLength={300} required />
      <AdminCheckbox label="Show in the shop" name="isActive" defaultChecked={product?.isActive ?? true} />
      <AdminCheckbox label="Show first on the home page" name="isFeatured" defaultChecked={product?.isFeatured ?? false} />
    </>
  );
}
