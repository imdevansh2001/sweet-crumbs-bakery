import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Refunds and Cancellation | Sweet Crumbs Bakery",
  description: "How to cancel an order and ask for a refund.",
};

const sections = [
  {
    title: "If you cancel",
    text: "Use the Cancel order button before the bakery confirms the order and before you pay online. After that, contact us.",
  },
  {
    title: "Online orders that are not paid",
    text: "Pay within 30 minutes. After that, the order can be cancelled so others can buy the items.",
  },
  {
    title: "If the bakery cancels",
    text: "If you already paid, the bakery returns your money.",
  },
  {
    title: "A problem with your order",
    text: "Contact us on the same day with your order number and photos.",
  },
  {
    title: "A real business must add",
    text: "How many days refunds take, how the money is returned, and which orders can’t be refunded.",
  },
];

export default function RefundsPage() {
  return (
    <InfoPage title="Refunds and Cancellation" sections={sections} isPolicy />
  );
}
