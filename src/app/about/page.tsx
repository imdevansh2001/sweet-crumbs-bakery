import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";
import { TreatArt } from "@/components/treat-art";
import { ButtonLink } from "@/components/ui/button";

export const metadata: Metadata = {
  title: "About | Sweet Crumbs Bakery",
  description: "The story, ingredients and baking of Sweet Crumbs Bakery.",
};

const sections = [
  {
    title: "Our story",
    text: "Sweet Crumbs is a sample neighborhood bakery in Pune, made for a portfolio project.",
  },
  {
    title: "Our mission",
    text: "We want choosing a treat to be simple, with clear prices and clear egg or eggless labels.",
  },
  {
    title: "Our ingredients",
    text: "Every product page lists its ingredients and allergens, so you know what is inside.",
  },
  {
    title: "How we bake",
    text: "We bake in small batches. You choose a day and time for your order.",
  },
];

export default function AboutPage() {
  return (
    <InfoPage title="About us" sections={sections}>
      <div className="grid grid-cols-3 gap-4 rounded-2xl bg-beige p-6">
        <TreatArt kind="bread" />
        <TreatArt kind="cake" />
        <TreatArt kind="pastry" />
      </div>
      <ButtonLink href="/shop" className="self-start">
        Go to the shop
      </ButtonLink>
    </InfoPage>
  );
}
