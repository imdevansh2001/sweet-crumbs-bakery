import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Questions | Sweet Crumbs Bakery",
  description: "Answers about orders, delivery, eggless treats and coupons.",
};

const sections = [
  {
    title: "Do you have eggless treats?",
    text: "Yes. Every product says if it is eggless or contains egg.",
  },
  {
    title: "Do I need an account?",
    text: "You can look around without one. You need an account to order.",
  },
  {
    title: "How early must I order?",
    text: "Order at least one day before. You can choose a date in the next 14 days.",
  },
  {
    title: "Can I write a message on a cake?",
    text: "Yes. Type up to 40 letters on the cake’s page.",
  },
  {
    title: "Can I cancel?",
    text: "You can cancel on the order page until the bakery confirms the order or you pay online.",
  },
  {
    title: "How do coupons work?",
    text: "Type the code at checkout. Each customer can use a coupon once.",
  },
  {
    title: "I have an allergy. What should I do?",
    text: "Read the allergens on the product page and contact us before you order.",
  },
];

export default function FaqPage() {
  return <InfoPage title="Common questions" sections={sections} />;
}
