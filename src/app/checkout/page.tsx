import type { Metadata } from "next";
import { redirect } from "next/navigation";
import { Suspense } from "react";
import { CheckoutForm } from "@/components/checkout-form";
import { ButtonLink } from "@/components/ui/button";
import { getOrderDates } from "@/lib/checkout-options";
import { getSession } from "@/server/auth";
import { getCart } from "@/server/cart";
import { isRazorpayReady } from "@/server/razorpay";

export const metadata: Metadata = {
  title: "Checkout | Sweet Crumbs Bakery",
  robots: { index: false },
};

export default function CheckoutPage() {
  return (
    <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-8 px-4 py-12 sm:px-6 lg:px-8">
      <h1 className="font-display text-4xl font-bold">Checkout</h1>
      <Suspense fallback={<p role="status">Loading checkout…</p>}>
        <CheckoutContents />
      </Suspense>
    </main>
  );
}

async function CheckoutContents() {
  const session = await getSession();
  if (!session) redirect("/login?next=/checkout");

  const cart = await getCart();
  if (cart.lines.length === 0 || cart.hasProblem) {
    return (
      <div className="flex flex-col items-start gap-4">
        <p className="text-lg">
          {cart.hasProblem
            ? "Some items in your cart need fixing."
            : "Your cart is empty."}
        </p>
        <ButtonLink href={cart.hasProblem ? "/cart" : "/shop"}>
          {cart.hasProblem ? "Go to the cart" : "Go to the shop"}
        </ButtonLink>
      </div>
    );
  }

  return (
    <CheckoutForm
      name={session.user.name}
      email={session.user.email}
      dates={getOrderDates()}
      subtotalPaise={cart.subtotalPaise}
      canPayOnline={isRazorpayReady()}
    />
  );
}
