import type { Metadata } from "next";
import { TreatArt } from "@/components/treat-art";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = { title: "Not found | Sweet Crumbs Bakery" };

export default function NotFound() {
  return (
    <div className="mx-auto flex w-full max-w-md flex-1 flex-col items-center gap-6 px-4 py-12 text-center">
      <TreatArt kind="cookie" className="size-40" />
      <h1 className="font-display text-4xl font-bold">Page not found</h1>
      <p className="text-lg">This page may have moved or been eaten.</p>
      <ButtonLink href="/shop">Go to the shop</ButtonLink>
    </div>
  );
}
