"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { usePageReady } from "@/lib/use-page-ready";
import { startPayment, verifyPayment } from "@/server/payment-actions";

type RazorpayAnswer = {
  razorpay_payment_id: string;
  razorpay_signature: string;
};

type RazorpayOptions = {
  key: string;
  order_id: string;
  amount: number;
  currency: string;
  name: string;
  timeout: number;
  prefill: { name: string; email: string; contact: string };
  theme: { color: string };
  handler: (answer: RazorpayAnswer) => void;
  modal: { ondismiss: () => void };
};

declare global {
  interface Window {
    Razorpay?: new (options: RazorpayOptions) => { open: () => void };
  }
}

const scriptUrl = "https://checkout.razorpay.com/v1/checkout.js";

// Loads Razorpay's payment window. Card details go only to Razorpay.
function loadRazorpay() {
  return new Promise<void>((resolve, reject) => {
    if (window.Razorpay) return resolve();
    const script = document.createElement("script");
    script.src = scriptUrl;
    script.onload = () => resolve();
    script.onerror = () => {
      script.remove();
      reject(new Error("Razorpay did not load"));
    };
    document.body.append(script);
  });
}

export function PayButton({ orderNumber }: { orderNumber: string }) {
  const isReady = usePageReady();
  const [isBusy, setIsBusy] = useState(false);
  const [message, setMessage] = useState("");

  async function check(answer: RazorpayAnswer) {
    setMessage("Checking your payment…");
    try {
      const result = await verifyPayment({
        orderNumber,
        paymentId: answer.razorpay_payment_id,
        signature: answer.razorpay_signature,
      });
      setMessage(result.message);
    } catch {
      setMessage(
        "We are still checking your payment. Please don’t pay again yet.",
      );
    }
  }

  async function handlePay() {
    setIsBusy(true);
    setMessage("");
    try {
      const start = await startPayment(orderNumber);
      if (!start.ok) {
        setMessage(start.message);
        setIsBusy(false);
        return;
      }
      await loadRazorpay();
      new window.Razorpay!({
        key: start.keyId,
        order_id: start.razorpayOrderId,
        amount: start.amountPaise,
        currency: "INR",
        name: "Sweet Crumbs Bakery",
        timeout: 15 * 60,
        prefill: {
          name: start.name,
          email: start.email,
          contact: start.phone,
        },
        theme: { color: "#4a2c20" },
        // The button stays off here, so nobody pays twice while we check.
        handler: (answer) => void check(answer),
        modal: {
          ondismiss: () => {
            setMessage("Payment was not finished. You can try again.");
            setIsBusy(false);
          },
        },
      }).open();
    } catch {
      setMessage("Payment could not start. Please try again.");
      setIsBusy(false);
    }
  }

  return (
    <div className="flex flex-col items-start gap-3">
      <p>Please pay within 30 minutes to keep your items.</p>
      <Button id="pay" disabled={!isReady || isBusy} onClick={handlePay}>
        Pay now
      </Button>
      <p id="pay-message" role="status" className="empty:hidden">
        {message}
      </p>
    </div>
  );
}
