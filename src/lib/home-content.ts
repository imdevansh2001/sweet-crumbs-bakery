export const navLinks = [
  { label: "Shop", href: "/shop" },
  { label: "Custom cakes", href: "/#custom-cakes" },
  { label: "About", href: "/about" },
  { label: "Contact", href: "/contact" },
  { label: "Account", href: "/account" },
];

export const policyLinks = [
  { label: "Questions", href: "/faq" },
  { label: "Delivery", href: "/delivery" },
  { label: "Refunds", href: "/refunds" },
  { label: "Privacy", href: "/privacy" },
  { label: "Terms", href: "/terms" },
];

export type TreatKind =
  | "cake"
  | "cupcake"
  | "cookie"
  | "brownie"
  | "pastry"
  | "bread";

const kindByCategory: Record<string, TreatKind> = {
  cakes: "cake",
  cupcakes: "cupcake",
  cookies: "cookie",
  brownies: "brownie",
  pastries: "pastry",
  breads: "bread",
};

// Chooses a drawing for a category. A new category gets the cake drawing.
export function getTreatKind(categorySlug: string): TreatKind {
  return kindByCategory[categorySlug] ?? "cake";
}

export const sampleReviews = [
  {
    quote: "The truffle cake was soft, rich and not too sweet.",
    author: "Sample customer 1",
  },
  {
    quote: "Lovely eggless cupcakes for our family party.",
    author: "Sample customer 2",
  },
  {
    quote: "The croissants were crisp and fresh.",
    author: "Sample customer 3",
  },
];
