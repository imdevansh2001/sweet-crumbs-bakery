import type { Metadata } from "next";
import Link from "next/link";
import { Suspense } from "react";
import { CartLineControls } from "@/components/cart-line-controls";
import { TreatArt } from "@/components/treat-art";
import { ButtonLink } from "@/components/ui/button";
import { getTreatKind } from "@/lib/home-content";
import { formatPaise } from "@/lib/money";
import { getCart } from "@/server/cart";

export const metadata: Metadata = {
  title: "Cart | Sweet Crumbs Bakery",
  robots: { index: false },
};

export default function CartPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold">Your cart</h1>
      <Suspense fallback={<p role="status">Loading your cart…</p>}>
        <CartContents />
      </Suspense>
    </main>
  );
}

async function CartContents() {
  const cart = await getCart();

  if (cart.lines.length === 0) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-lg">Your cart is empty.</p>
        <ButtonLink href="/shop">Go to the shop</ButtonLink>
      </div>
    );
  }

  return (
    <div className="grid items-start gap-10 lg:grid-cols-3">
      <ul className="flex flex-col gap-6 lg:col-span-2">
        {cart.lines.map((line) => (
          <li
            key={line.id}
            className="flex flex-col gap-4 rounded-2xl border border-beige bg-white p-6 sm:flex-row"
          >
            <div className="flex shrink-0 items-center justify-center self-start rounded-xl bg-beige p-2">
              <TreatArt
                kind={getTreatKind(line.categorySlug)}
                className="size-24"
              />
            </div>
            <div className="flex min-w-0 flex-1 flex-col gap-2">
              <h2 className="font-display text-xl font-bold">
                <Link href={`/shop/${line.slug}`} className="hover:underline">
                  {line.productName}
                </Link>
              </h2>
              <p className="text-mocha">
                {[line.variantLabel, line.eggLabel, ...line.extras].join(", ")}
              </p>
              {line.cakeMessage && (
                <p className="break-words">Message: {line.cakeMessage}</p>
              )}
              {line.instructions && (
                <p className="break-words">Instructions: {line.instructions}</p>
              )}
              <p>{formatPaise(line.unitPaise)} each</p>
              {line.problem && <p className="text-error">{line.problem}</p>}
              <CartLineControls
                itemId={line.id}
                name={line.productName}
                quantity={line.quantity}
              />
            </div>
            <p className="text-lg font-bold">{formatPaise(line.linePaise)}</p>
          </li>
        ))}
      </ul>

      <section className="flex flex-col gap-4 rounded-2xl bg-beige p-6">
        <h2 className="font-display text-2xl font-bold">Summary</h2>
        <dl className="flex flex-col gap-3">
          <div className="flex justify-between gap-4">
            <dt>Subtotal</dt>
            <dd id="subtotal" className="font-bold">
              {formatPaise(cart.subtotalPaise)}
            </dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Delivery</dt>
            <dd>Added at checkout</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Discount</dt>
            <dd>Added at checkout</dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-tan pt-3 text-lg font-bold">
            <dt>Total for now</dt>
            <dd>{formatPaise(cart.subtotalPaise)}</dd>
          </div>
        </dl>
        {cart.hasProblem && (
          <p className="text-error">Please fix the items marked in red.</p>
        )}
        {!cart.hasProblem && (
          <ButtonLink href="/checkout">Go to checkout</ButtonLink>
        )}
        <ButtonLink href="/shop" variant="secondary">
          Continue shopping
        </ButtonLink>
      </section>
    </div>
  );
}
