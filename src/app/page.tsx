import Link from "next/link";
import { ProductCard } from "@/components/product-card";
import { TreatArt } from "@/components/treat-art";
import { ButtonLink } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { getTreatKind, sampleReviews } from "@/lib/home-content";
import { getCatalog, getCategories } from "@/server/products";

const container = "mx-auto w-full max-w-6xl px-4 sm:px-6 lg:px-8";
const heading = "font-display text-3xl font-bold";
const productGrid = "grid gap-6 sm:grid-cols-2 lg:grid-cols-3";

export default async function Home() {
  const [catalog, categories] = await Promise.all([
    getCatalog(),
    getCategories(),
  ]);
  const featured = catalog.filter((product) => product.isFeatured).slice(0, 3);
  const popular = catalog
    .filter((product) => !featured.includes(product))
    .slice(0, 3);

  return (
      <main id="top" className="flex flex-col gap-16 pb-16">
        <section className="bg-beige">
          <div
            className={`${container} grid items-center gap-8 py-12 md:grid-cols-2`}
          >
            <div className="flex flex-col items-start gap-6">
              <h1 className="font-display text-4xl font-bold sm:text-6xl">
                Fresh from our oven to your table
              </h1>
              <p className="max-w-md text-lg">
                Cakes, breads and little treats, baked with care in Pune.
              </p>
              <div className="flex flex-wrap gap-4">
                <ButtonLink href="/shop">Shop now</ButtonLink>
                <ButtonLink href="#custom-cakes" variant="secondary">
                  Custom cakes
                </ButtonLink>
              </div>
            </div>
            <TreatArt kind="cake" className="mx-auto w-full max-w-sm" />
          </div>
        </section>

        <section id="products" className={`${container} flex flex-col gap-6`}>
          <h2 className={heading}>Featured products</h2>
          <div className={productGrid}>
            {featured.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>

        <section id="categories" className={`${container} flex flex-col gap-6`}>
          <h2 className={heading}>Categories</h2>
          <ul className="grid grid-cols-2 gap-4 sm:grid-cols-3 lg:grid-cols-6">
            {categories.map((category) => (
              <li key={category.slug}>
                <Link
                  href={`/shop?category=${category.slug}`}
                  className="flex flex-col items-center gap-2 rounded-2xl bg-beige p-4 font-semibold hover:underline"
                >
                  <TreatArt
                    kind={getTreatKind(category.slug)}
                    className="size-24"
                  />
                  {category.name}
                </Link>
              </li>
            ))}
          </ul>
        </section>

        <section className={`${container} flex flex-col gap-6`}>
          <h2 className={heading}>More favorites</h2>
          <div className={productGrid}>
            {popular.map((product) => (
              <ProductCard key={product.slug} product={product} />
            ))}
          </div>
        </section>

        <section className={container}>
          <div className="flex flex-col gap-2 rounded-2xl bg-sage p-8">
            <h2 className={heading}>Sample offer</h2>
            <p className="text-lg">
              10% off orders of ₹300 or more, up to ₹150. Use WELCOME10 once.
            </p>
          </div>
        </section>

        <section id="custom-cakes" className="bg-cocoa text-cream">
          <div
            className={`${container} grid items-center gap-8 py-12 md:grid-cols-2`}
          >
            <TreatArt
              kind="cupcake"
              className="mx-auto w-full max-w-xs rounded-full bg-beige p-6"
            />
            <div className="flex flex-col items-start gap-4">
              <h2 className={heading}>A cake made just for you</h2>
              <p className="max-w-md text-lg">
                Choose the size, flavor and message. Egg and eggless options.
              </p>
              <ButtonLink
                href="/contact"
                variant="soft"
                className="focus-visible:outline-cream"
              >
                Contact us
              </ButtonLink>
            </div>
          </div>
        </section>

        <section id="about" className={`${container} flex flex-col gap-4`}>
          <h2 className={heading}>About the bakery</h2>
          <p className="max-w-2xl text-lg text-mocha">
            Sweet Crumbs is a neighborhood bakery in Pune. We bake in small
            batches and label every treat as egg or eggless, so choosing is easy.
          </p>
        </section>

        <section className={`${container} flex flex-col gap-6`}>
          <h2 className={heading}>Sample reviews</h2>
          <div className={productGrid}>
            {sampleReviews.map((review) => (
              <Card key={review.author}>
                <blockquote className="text-lg">“{review.quote}”</blockquote>
                <p className="mt-4 text-mocha">{review.author}</p>
              </Card>
            ))}
          </div>
        </section>

        <section id="contact" className={`${container} flex flex-col gap-4`}>
          <h2 className={heading}>Contact us</h2>
          <p className="text-mocha">
            Sample details. Please don’t call or write to these.
          </p>
          <address className="flex flex-col gap-2 text-lg not-italic">
            <span>Sample Street, Pune, Maharashtra</span>
            <span>Phone: +91 00000 00000</span>
            <span>Email: hello@sweetcrumbs.example</span>
            <span>Open every day, 9 am to 9 pm</span>
          </address>
        </section>
      </main>
  );
}
