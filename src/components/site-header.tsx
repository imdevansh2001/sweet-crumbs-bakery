"use client";

import Link from "next/link";
import { useState, type ReactNode } from "react";
import { navLinks } from "@/lib/home-content";

export function SiteHeader({ cartLink }: { cartLink: ReactNode }) {
  const [isOpen, setIsOpen] = useState(false);

  return (
    <header className="sticky top-0 z-10 border-b border-beige bg-cream">
      <div className="mx-auto flex max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
        <Link href="/" className="font-display text-xl font-bold">
          Sweet Crumbs
        </Link>

        <nav aria-label="Main menu" className="hidden gap-8 md:flex md:ml-auto md:mr-8">
          {navLinks.map((link) => (
            <Link key={link.href} href={link.href} className="hover:underline">
              {link.label}
            </Link>
          ))}
        </nav>

        <div className="flex items-center gap-4">
          {cartLink}
          <button
          type="button"
          className="min-h-12 cursor-pointer rounded-full border border-cocoa px-5 font-semibold md:hidden"
          aria-expanded={isOpen}
          aria-controls="mobile-menu"
          onClick={() => setIsOpen(!isOpen)}
        >
          {isOpen ? "Close" : "Menu"}
          </button>
        </div>
      </div>

      <nav
        id="mobile-menu"
        aria-label="Phone menu"
        hidden={!isOpen}
        className="border-t border-beige px-4 py-2 md:hidden"
      >
        {navLinks.map((link) => (
          <Link
            key={link.href}
            href={link.href}
            className="block py-3"
            onClick={() => setIsOpen(false)}
          >
            {link.label}
          </Link>
        ))}
      </nav>
    </header>
  );
}
