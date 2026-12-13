"use client";

import Link from "next/link";
import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { TextField } from "@/components/ui/text-field";
import { formatPaise } from "@/lib/money";
import { maxPerLine } from "@/lib/cart-limits";
import { addToCart, type CartResult } from "@/server/cart-actions";

type Variant = {
  id: string;
  label: string;
  eggType: "EGG" | "EGGLESS";
  pricePaise: number;
  stock: number;
};

type Customization = {
  id: string;
  group: string;
  label: string;
  extraPaise: number;
};

type ProductOptionsProps = {
  variants: Variant[];
  customizations: Customization[];
  isCake: boolean;
};

const selectStyles = "min-h-12 rounded-xl border border-tan bg-white px-4";

// This price is only a preview. The server works it out again at checkout.
export function ProductOptions({
  variants,
  customizations,
  isCake,
}: ProductOptionsProps) {
  const groups = [...new Set(customizations.map((item) => item.group))];
  const firstAvailable = variants.find((item) => item.stock > 0) ?? variants[0];

  const [variantId, setVariantId] = useState(firstAvailable.id);
  const [quantity, setQuantity] = useState(1);
  const [cakeMessage, setCakeMessage] = useState("");
  const [instructions, setInstructions] = useState("");
  const [result, setResult] = useState<CartResult | null>(null);
  const [isPending, startTransition] = useTransition();
  const [choices, setChoices] = useState<Record<string, string>>(() =>
    Object.fromEntries(
      groups.map((group) => [
        group,
        customizations.find((item) => item.group === group)!.id,
      ]),
    ),
  );

  const variant = variants.find((item) => item.id === variantId)!;
  const maxQuantity = Math.min(variant.stock, maxPerLine);
  const extraPaise = customizations
    .filter((item) => choices[item.group] === item.id)
    .reduce((total, item) => total + item.extraPaise, 0);
  const totalPaise = (variant.pricePaise + extraPaise) * quantity;

  function changeVariant(id: string) {
    setVariantId(id);
    setQuantity(1);
  }

  function handleAdd() {
    startTransition(async () => {
      try {
        setResult(
          await addToCart({
            variantId,
            customizationIds: Object.values(choices),
            quantity,
            cakeMessage,
            instructions,
          }),
        );
      } catch {
        setResult({
          ok: false,
          message: "Something went wrong. Please try again.",
        });
      }
    });
  }

  return (
    <div className="flex flex-col gap-5">
      <div className="flex flex-col gap-2">
        <label htmlFor="variant" className="font-semibold">
          Size and type
        </label>
        <select
          id="variant"
          value={variantId}
          onChange={(event) => changeVariant(event.target.value)}
          className={selectStyles}
        >
          {variants.map((item) => (
            <option key={item.id} value={item.id} disabled={item.stock < 1}>
              {item.label}, {item.eggType === "EGG" ? "with egg" : "eggless"},{" "}
              {formatPaise(item.pricePaise)}
              {item.stock < 1 ? " (sold out)" : ""}
            </option>
          ))}
        </select>
      </div>

      {groups.map((group) => (
        <div key={group} className="flex flex-col gap-2">
          <label htmlFor={`choice-${group}`} className="font-semibold">
            {group}
          </label>
          <select
            id={`choice-${group}`}
            value={choices[group]}
            onChange={(event) =>
              setChoices({ ...choices, [group]: event.target.value })
            }
            className={selectStyles}
          >
            {customizations
              .filter((item) => item.group === group)
              .map((item) => (
                <option key={item.id} value={item.id}>
                  {item.label}
                  {item.extraPaise > 0
                    ? `, add ${formatPaise(item.extraPaise)}`
                    : ""}
                </option>
              ))}
          </select>
        </div>
      ))}

      {isCake && (
        <>
          <TextField
            id="cake-message"
            label="Message on cake (optional)"
            maxLength={40}
            value={cakeMessage}
            onChange={(event) => setCakeMessage(event.target.value)}
          />
          <TextField
            id="instructions"
            label="Special instructions (optional)"
            maxLength={200}
            value={instructions}
            onChange={(event) => setInstructions(event.target.value)}
          />
        </>
      )}

      <div className="flex flex-col gap-2">
        <span id="quantity-label" className="font-semibold">
          Quantity
        </span>
        <div
          role="group"
          aria-labelledby="quantity-label"
          className="flex items-center gap-4"
        >
          <Button
            variant="secondary"
            aria-label="One less"
            disabled={quantity <= 1}
            onClick={() => setQuantity(quantity - 1)}
          >
            −
          </Button>
          <output id="quantity" className="min-w-6 text-center text-lg font-bold">
            {quantity}
          </output>
          <Button
            variant="secondary"
            aria-label="One more"
            disabled={quantity >= maxQuantity}
            onClick={() => setQuantity(quantity + 1)}
          >
            +
          </Button>
        </div>
      </div>

      <p className="text-2xl font-bold" aria-live="polite">
        Total: <span id="total">{formatPaise(totalPaise)}</span>
      </p>

      <Button
        id="add-to-cart"
        disabled={variant.stock < 1 || isPending}
        onClick={handleAdd}
      >
        {variant.stock < 1 ? "Sold out" : isPending ? "Adding…" : "Add to cart"}
      </Button>

      <p
        id="add-result"
        role="status"
        className={result && !result.ok ? "text-error" : ""}
      >
        {result?.message}{" "}
        {result?.ok && (
          <Link href="/cart" className="underline">
            View cart
          </Link>
        )}
      </p>
    </div>
  );
}
