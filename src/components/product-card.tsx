import Link from "next/link";
import { TreatArt } from "@/components/treat-art";
import { Card } from "@/components/ui/card";
import { getTreatKind } from "@/lib/home-content";
import { formatPaise } from "@/lib/money";
import type { CatalogProduct } from "@/server/products";

export function ProductCard({ product }: { product: CatalogProduct }) {
  return (
    <Card className="relative flex flex-col gap-2">
      <div className="mb-2 flex justify-center rounded-xl bg-beige p-4">
        <TreatArt
          kind={getTreatKind(product.category.slug)}
          className="size-40"
        />
      </div>
      <h3 className="font-display text-xl font-bold">
        {/* The invisible layer makes the whole card clickable. */}
        <Link
          href={`/shop/${product.slug}`}
          className="after:absolute after:inset-0 after:rounded-2xl hover:underline"
        >
          {product.name}
        </Link>
      </h3>
      <p className="text-mocha">{product.eggLabel}</p>
      <p className="text-lg font-bold">
        {product.hasSeveralPrices && "From "}
        {formatPaise(product.fromPaise)}
      </p>
      <p className={product.inStock ? "text-mocha" : "text-error"}>
        {product.inStock ? "In stock" : "Sold out"}
      </p>
    </Card>
  );
}
