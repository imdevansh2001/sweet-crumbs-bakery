import type { Metadata } from "next";
import { ContactForm } from "@/components/contact-form";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Contact | Sweet Crumbs Bakery",
  description: "Send a message to Sweet Crumbs Bakery.",
};

const sections = [
  {
    title: "Sample details",
    text: (
      <address className="flex flex-col gap-2 not-italic">
        <span>Please don’t call or write to these.</span>
        <span>Sample Street, Pune, Maharashtra</span>
        <span>Phone: +91 00000 00000</span>
        <span>Email: hello@sweetcrumbs.example</span>
        <span>Open every day, 9 am to 9 pm</span>
      </address>
    ),
  },
];

export default function ContactPage() {
  return (
    <InfoPage title="Contact us" sections={sections}>
      <h2 className="font-display text-2xl font-bold">Send a message</h2>
      <ContactForm />
    </InfoPage>
  );
}
