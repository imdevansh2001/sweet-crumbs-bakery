import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";
import { timeSlots } from "@/lib/checkout-options";
import { formatPaise } from "@/lib/money";
import { getDeliveryAreas } from "@/server/delivery";

export const metadata: Metadata = {
  title: "Delivery Policy | Sweet Crumbs Bakery",
  description: "Where we deliver in Pune, when, and what it costs.",
};

export default async function DeliveryPage() {
  const areas = await getDeliveryAreas();
  const sections = [
    {
      title: "Where we deliver",
      text: (
        <ul className="flex flex-col gap-2">
          {areas.map((area) => (
            <li key={area.pinCode}>
              {area.pinCode}, {area.area}: {formatPaise(area.chargePaise)}
            </li>
          ))}
        </ul>
      ),
    },
    {
      title: "When",
      text: `Choose a date from tomorrow up to 14 days ahead. Times: ${timeSlots.join("; ")}.`,
    },
    {
      title: "Pickup",
      text: "Pickup from the bakery is free.",
    },
    {
      title: "If nobody is home",
      text: "We call the phone number on the order. Please keep it nearby.",
    },
    {
      title: "A real business must add",
      text: "What happens when a delivery is late, damaged or not collected.",
    },
  ];
  return <InfoPage title="Delivery Policy" sections={sections} isPolicy />;
}
