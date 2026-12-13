import type { Metadata } from "next";
import { InfoPage } from "@/components/info-page";

export const metadata: Metadata = {
  title: "Privacy Policy | Sweet Crumbs Bakery",
  description: "What information we keep and why.",
};

const sections = [
  {
    title: "What we keep",
    text: "Your name, email, phone, delivery address, orders and messages to us. For logins, we also keep the device’s internet address and browser type. Passwords are scrambled so nobody can read them.",
  },
  {
    title: "Why we keep it",
    text: "To prepare orders, deliver them, answer you and keep accounts safe.",
  },
  {
    title: "Cookies",
    text: "Cookies are small notes saved in your browser. We use one for your cart and one to keep you logged in. We don’t use cookies for ads.",
  },
  {
    title: "Who else sees it",
    text: "The companies that run our database and website. If you pay online, Razorpay gets your name, email, phone and payment details. We never store card details.",
  },
  {
    title: "Your choices",
    text: "Contact us to see, correct or delete your information. The law may require us to keep some order records.",
  },
  {
    title: "A real business must add",
    text: "The legal business name, address, grievance contact, how long information is kept, and the current Indian privacy rules.",
  },
];

export default function PrivacyPage() {
  return <InfoPage title="Privacy Policy" sections={sections} isPolicy />;
}
