import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Terms and Conditions | Sweet Crumbs Bakery",
  description: "The rules for using this website and ordering.",
};

const sections = [
  {
    title: "Orders",
    text: "An order starts as “Order received”. It is accepted when its status changes to “Confirmed”.",
  },
  {
    title: "Prices",
    text: "Prices are in Indian rupees. The total is shown before you place the order.",
  },
  {
    title: "Your account",
    text: "Give correct details and keep your password private.",
  },
  {
    title: "Food and allergies",
    text: "Read the ingredients and allergens before you order. Different foods may be made in the same kitchen.",
  },
  {
    title: "A real business must add",
    text: "The legal name, address, tax and FSSAI food license numbers, and the courts that handle disputes.",
  },
];

export default function TermsPage() {
  return <InfoPage title="Terms and Conditions" sections={sections} isPolicy />;
}
