import Link from "next/link";
import { navLinks, policyLinks } from "@/lib/home-content";

export function SiteFooter() {
  return (
    <footer className="bg-cocoa-dark text-cream">
      <div className="mx-auto flex max-w-6xl flex-col gap-6 px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-1">
          <p className="font-display text-xl font-bold">Sweet Crumbs Bakery</p>
          <p>A portfolio project with sample products and details.</p>
        </div>
        <nav aria-label="Footer menu" className="flex flex-wrap gap-x-6 gap-y-3">
          {[...navLinks, ...policyLinks].map((link) => (
            <Link
              key={link.href}
              href={link.href}
              className="hover:underline focus-visible:outline-cream"
            >
              {link.label}
            </Link>
          ))}
        </nav>
      </div>
    </footer>
  );
}
