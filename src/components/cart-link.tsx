import Link from "next/link";
import { getCart, getCartId } from "@/server/cart";

// If the database has a problem, the menu still works without the number.
export async function CartLink() {
  const cartId = await getCartId();
  if (!cartId) return <CartLinkText count={0} />;

  const cart = await getCart().catch((error: unknown) => {
    console.error("Cart number failed", error);
    return null;
  });
  return cart ? <CartLinkText count={cart.count} /> : <CartLinkFallback />;
}

function CartLinkText({ count }: { count: number }) {
  return (
    <Link href="/cart" className="font-semibold hover:underline">
      Cart ({count})
    </Link>
  );
}

// Shown for a moment while the number loads.
export function CartLinkFallback() {
  return (
    <Link href="/cart" className="font-semibold hover:underline">
      Cart
    </Link>
  );
}
