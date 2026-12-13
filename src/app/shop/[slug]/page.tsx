import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { ProductCard } from "@/components/product-card";
import { ProductOptions } from "@/components/product-options";
import { TreatArt } from "@/components/treat-art";
import { getTreatKind } from "@/lib/home-content";
import { siteUrl } from "@/lib/site-url";
import { getCatalog, getProduct } from "@/server/products";

// Wait for the product first, so a missing one gives a real "not found" page.
export const instant = false;

// Prepares today's product pages when the site is built.
export async function generateStaticParams() {
  const catalog = await getCatalog();
  return catalog.map((product) => ({ slug: product.slug }));
}

export async function generateMetadata({
  params,
}: PageProps<"/shop/[slug]">): Promise<Metadata> {
  const product = await getProduct((await params).slug);
  if (!product) return { title: "Product not found | Sweet Crumbs Bakery" };
  return {
    title: `${product.name} | Sweet Crumbs Bakery`,
    description: product.description,
    alternates: { canonical: `/shop/${product.slug}` },
  };
}

export default async function ProductPage({
  params,
}: PageProps<"/shop/[slug]">) {
  const { slug } = await params;
  const [product, catalog] = await Promise.all([
    getProduct(slug),
    getCatalog(),
  ]);
  if (!product) notFound();

  // Show the same category first, then other products.
  const others = catalog.filter((item) => item.slug !== slug);
  const sameCategory = others.filter(
    (item) => item.category.slug === product.category.slug,
  );
  const related = [
    ...sameCategory,
    ...others.filter((item) => !sameCategory.includes(item)),
  ].slice(0, 3);

  // Product facts that search engines can read.
  const prices = product.variants.map((variant) => variant.pricePaise / 100);
  const facts = {
    "@context": "https://schema.org",
    "@type": "Product",
    name: product.name,
    description: product.description,
    url: `${siteUrl}/shop/${product.slug}`,
    offers: {
      "@type": "AggregateOffer",
      priceCurrency: "INR",
      lowPrice: Math.min(...prices),
      highPrice: Math.max(...prices),
      offerCount: prices.length,
      availability: product.variants.some((variant) => variant.stock > 0)
        ? "https://schema.org/InStock"
        : "https://schema.org/OutOfStock",
    },
  };

  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-12 px-4 py-12 sm:px-6 lg:px-8">
      {/* Replacing "<" keeps product text from becoming code. */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{
          __html: JSON.stringify(facts).replace(/</g, "\\u003c"),
        }}
      />
      <Link href="/shop" className="self-start underline">
        Back to shop
      </Link>

      <div className="grid gap-10 md:grid-cols-2">
        <div className="flex items-center justify-center self-start rounded-2xl bg-beige p-8">
          <TreatArt
            kind={getTreatKind(product.category.slug)}
            className="w-full max-w-sm"
          />
        </div>

        <div className="flex flex-col gap-6">
          <h1 className="font-display text-4xl font-bold">{product.name}</h1>
          <p className="text-lg">{product.description}</p>
          <ProductOptions
            key={product.slug}
            variants={product.variants}
            customizations={product.customizations}
            isCake={product.category.slug === "cakes"}
          />
          <dl className="flex flex-col gap-4 border-t border-beige pt-6">
            <div>
              <dt className="font-semibold">Ingredients</dt>
              <dd>{product.ingredients}</dd>
            </div>
            <div>
              <dt className="font-semibold">Allergens</dt>
              <dd>{product.allergens}</dd>
            </div>
          </dl>
        </div>
      </div>

      <section className="flex flex-col gap-6">
        <h2 className="font-display text-3xl font-bold">You may also like</h2>
        <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {related.map((item) => (
            <ProductCard key={item.slug} product={item} />
          ))}
        </div>
      </section>
    </main>
  );
}
