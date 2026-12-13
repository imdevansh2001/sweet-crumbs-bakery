import type { Metadata } from "next";
import Form from "next/form";
import Link from "next/link";
import { Suspense } from "react";
import { ProductCard } from "@/components/product-card";
import { Button, ButtonLink } from "@/components/ui/button";
import { getCatalog, getCategories } from "@/server/products";

export const metadata: Metadata = {
  alternates: { canonical: "/shop" },
  title: "Shop | Sweet Crumbs Bakery",
  description: "Browse cakes, cupcakes, cookies, brownies, pastries and breads.",
};

const pageSize = 12;
const fieldStyles = "min-h-12 w-full rounded-xl border border-tan bg-white px-4";

export default function ShopPage({ searchParams }: PageProps<"/shop">) {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold">Shop</h1>
      <Suspense fallback={<p role="status">Loading products…</p>}>
        <ProductList searchParams={searchParams} />
      </Suspense>
    </main>
  );
}

// A web address can repeat a value, so keep only the first one.
function firstValue(value: string | string[] | undefined) {
  return (Array.isArray(value) ? value[0] : value)?.trim() ?? "";
}

async function ProductList({
  searchParams,
}: Pick<PageProps<"/shop">, "searchParams">) {
  const params = await searchParams;
  const search = firstValue(params.q).slice(0, 80);
  const category = firstValue(params.category);
  const sort = firstValue(params.sort);

  const [catalog, categories] = await Promise.all([
    getCatalog(),
    getCategories(),
  ]);

  const words = search.toLowerCase();
  const matches = catalog.filter(
    (product) =>
      (!category || product.category.slug === category) &&
      `${product.name} ${product.description} ${product.category.name}`
        .toLowerCase()
        .includes(words),
  );

  // The catalog already arrives in order of popularity.
  if (sort === "price-low") matches.sort((a, b) => a.fromPaise - b.fromPaise);
  if (sort === "price-high") matches.sort((a, b) => b.fromPaise - a.fromPaise);

  const pageCount = Math.max(1, Math.ceil(matches.length / pageSize));
  const requestedPage = Number.parseInt(firstValue(params.page), 10) || 1;
  const page = Math.min(Math.max(requestedPage, 1), pageCount);
  const shown = matches.slice((page - 1) * pageSize, page * pageSize);

  function pageHref(number: number) {
    const query = new URLSearchParams({
      q: search,
      category,
      sort,
      page: String(number),
    });
    return `/shop?${query}`;
  }

  return (
    <>
      <Form
        key={`${search}|${category}|${sort}`}
        action="/shop"
        className="grid items-end gap-4 sm:grid-cols-2 lg:grid-cols-4"
      >
        <label className="flex flex-col gap-2 font-semibold">
          Search
          <input
            type="search"
            name="q"
            defaultValue={search}
            maxLength={80}
            className={fieldStyles}
          />
        </label>
        <label className="flex flex-col gap-2 font-semibold">
          Category
          <select name="category" defaultValue={category} className={fieldStyles}>
            <option value="">All</option>
            {categories.map((item) => (
              <option key={item.slug} value={item.slug}>
                {item.name}
              </option>
            ))}
          </select>
        </label>
        <label className="flex flex-col gap-2 font-semibold">
          Sort by
          <select name="sort" defaultValue={sort} className={fieldStyles}>
            <option value="">Most popular</option>
            <option value="price-low">Price: low to high</option>
            <option value="price-high">Price: high to low</option>
          </select>
        </label>
        <Button type="submit">Show products</Button>
      </Form>

      <h2 className="sr-only">Products</h2>
      <p role="status">
        {matches.length} {matches.length === 1 ? "product" : "products"} found
      </p>

      {shown.length > 0 ? (
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {shown.map((product) => (
            <ProductCard key={product.slug} product={product} />
          ))}
        </div>
      ) : (
        <div className="flex flex-col items-start gap-4">
          <p>Try a different word or category.</p>
          <ButtonLink href="/shop" variant="secondary">
            Show everything
          </ButtonLink>
        </div>
      )}

      {pageCount > 1 && (
        <nav aria-label="Pages" className="flex items-center gap-6">
          {page > 1 && <Link href={pageHref(page - 1)}>Previous</Link>}
          <span>
            Page {page} of {pageCount}
          </span>
          {page < pageCount && <Link href={pageHref(page + 1)}>Next</Link>}
        </nav>
      )}
    </>
  );
}
