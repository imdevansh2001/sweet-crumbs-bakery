"use client";

import { useRouter } from "next/navigation";
import { useRef, useState, type FormEvent } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { formatOrderDate, timeSlots } from "@/lib/checkout-options";
import { formatPaise } from "@/lib/money";
import { usePageReady } from "@/lib/use-page-ready";
import { getQuote, placeOrder } from "@/server/checkout-actions";

type Quote = NonNullable<Awaited<ReturnType<typeof getQuote>>>;

type CheckoutFormProps = {
  name: string;
  email: string;
  dates: string[];
  subtotalPaise: number;
  canPayOnline: boolean;
};

const selectStyles = "min-h-12 rounded-xl border border-tan bg-white px-4";

export function CheckoutForm({
  name,
  email,
  dates,
  subtotalPaise,
  canPayOnline,
}: CheckoutFormProps) {
  const router = useRouter();
  const isReady = usePageReady();
  const formRef = useRef<HTMLFormElement>(null);
  const latestQuote = useRef(0);
  const [fulfilment, setFulfilment] = useState("DELIVERY");
  const [quote, setQuote] = useState<Quote | null>(null);
  const [fields, setFields] = useState<Record<string, string[]>>({});
  const [message, setMessage] = useState("");
  const [isPending, setIsPending] = useState(false);

  function readForm() {
    const entries = new FormData(formRef.current!).entries();
    return Object.fromEntries(
      [...entries].map(([key, value]) => [key, String(value)]),
    );
  }

  // Asks the server for the total. Only the newest answer is used.
  async function updateTotal() {
    const number = ++latestQuote.current;
    setQuote(null);
    try {
      const answer = await getQuote(readForm());
      if (number !== latestQuote.current) return;
      setQuote(answer);
      if (!answer) setMessage("Please log in again.");
    } catch {
      if (number === latestQuote.current) {
        setMessage("The total could not load. Please try again.");
      }
    }
  }

  // Clears old messages when the customer changes something.
  function refreshTotal() {
    setMessage("");
    setFields({});
    void updateTotal();
  }

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setMessage("");
    setFields({});
    if (!quote) {
      setMessage("Wait for the total, then press the button again.");
      await updateTotal();
      return;
    }
    setIsPending(true);
    try {
      const result = await placeOrder({
        ...readForm(),
        shownTotalPaise: quote.totalPaise,
      });
      if (result.ok) {
        router.push(`/orders/${result.orderNumber}`);
        return;
      }
      setMessage(result.message);
      setFields(result.fields ?? {});
      await updateTotal();
    } catch {
      setMessage("Something went wrong. Check your orders before trying again.");
    }
    setIsPending(false);
  }

  const isDelivery = fulfilment === "DELIVERY";
  const fieldError = (key: string) => fields[key]?.[0];

  // "post" keeps private details out of the web address.
  return (
    <form
      ref={formRef}
      method="post"
      onSubmit={handleSubmit}
      noValidate
      className="grid items-start gap-10 lg:grid-cols-3"
    >
      <div className="flex flex-col gap-5 lg:col-span-2">
        <TextField id="customerName" name="customerName" label="Name" defaultValue={name} autoComplete="name" maxLength={80} error={fieldError("customerName")} />
        <TextField id="email" name="email" type="email" label="Email" defaultValue={email} autoComplete="email" maxLength={254} error={fieldError("email")} />
        <TextField id="phone" name="phone" type="tel" label="Mobile number" autoComplete="tel" maxLength={20} error={fieldError("phone")} />

        <label className="flex flex-col gap-2 font-semibold">
          Delivery or pickup
          <select
            id="fulfilment"
            name="fulfilment"
            value={fulfilment}
            onChange={(event) => {
              setFulfilment(event.target.value);
              // Wait until the form shows the new choice.
              setTimeout(refreshTotal, 0);
            }}
            className={selectStyles}
          >
            <option value="DELIVERY">Delivery</option>
            <option value="PICKUP">Pickup from the bakery</option>
          </select>
        </label>

        <div className={isDelivery ? "flex flex-col gap-5" : "hidden"}>
          <TextField id="addressLine1" name="addressLine1" label="Address" autoComplete="address-line1" maxLength={120} error={fieldError("addressLine1")} />
          <TextField id="addressLine2" name="addressLine2" label="Landmark or floor (optional)" autoComplete="address-line2" maxLength={120} />
          <TextField id="city" name="city" label="City" defaultValue="Pune" maxLength={60} error={fieldError("city")} />
          <TextField id="state" name="state" label="State" defaultValue="Maharashtra" maxLength={60} error={fieldError("state")} />
          <TextField
            id="pinCode"
            name="pinCode"
            label="PIN code"
            inputMode="numeric"
            autoComplete="postal-code"
            maxLength={6}
            onBlur={refreshTotal}
            error={
              quote ? (quote.deliveryError ?? undefined) : fieldError("pinCode")
            }
          />
        </div>

        <label className="flex flex-col gap-2 font-semibold">
          Date
          <select id="date" name="date" className={selectStyles}>
            {dates.map((date) => (
              <option key={date} value={date}>
                {formatOrderDate(date)}
              </option>
            ))}
          </select>
          {fieldError("date") && <span className="text-error">{fieldError("date")}</span>}
        </label>
        <label className="flex flex-col gap-2 font-semibold">
          Time
          <select id="timeSlot" name="timeSlot" className={selectStyles}>
            {timeSlots.map((slot) => (
              <option key={slot}>{slot}</option>
            ))}
          </select>
        </label>
        <TextField id="notes" name="notes" label="Order notes (optional)" maxLength={300} />

        <label className="flex flex-col gap-2 font-semibold">
          Payment
          <select id="paymentMethod" name="paymentMethod" className={selectStyles}>
            {canPayOnline && (
              <option value="RAZORPAY">Pay online with Razorpay</option>
            )}
            <option value="CASH_ON_DELIVERY">Cash on delivery or pickup</option>
          </select>
        </label>
      </div>

      <section className="flex flex-col gap-4 rounded-2xl bg-beige p-6">
        <h2 className="font-display text-2xl font-bold">Summary</h2>
        <TextField id="couponCode" name="couponCode" label="Coupon (optional)" maxLength={30} error={quote?.couponError ?? undefined} />
        <Button id="apply" variant="secondary" onClick={refreshTotal}>
          Update total
        </Button>
        <dl id="totals" className="flex flex-col gap-3" aria-live="polite">
          <div className="flex justify-between gap-4">
            <dt>Subtotal</dt>
            <dd>{formatPaise(quote?.subtotalPaise ?? subtotalPaise)}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Discount</dt>
            <dd>{quote ? `−${formatPaise(quote.discountPaise)}` : "…"}</dd>
          </div>
          <div className="flex justify-between gap-4">
            <dt>Delivery</dt>
            <dd>
              {quote && !quote.deliveryError
                ? formatPaise(quote.deliveryPaise)
                : "Enter PIN code"}
            </dd>
          </div>
          <div className="flex justify-between gap-4 border-t border-tan pt-3 text-lg font-bold">
            <dt>Total</dt>
            <dd id="grand-total">
              {quote && !quote.deliveryError
                ? formatPaise(quote.totalPaise)
                : "…"}
            </dd>
          </div>
        </dl>
        <p id="checkout-message" role="alert" className="text-error empty:hidden">
          {message}
        </p>
        <Button id="place-order" type="submit" disabled={!isReady || isPending}>
          {isPending ? "Placing order…" : "Place order"}
        </Button>
      </section>
    </form>
  );
}
