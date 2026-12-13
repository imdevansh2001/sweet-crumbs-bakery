"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { maxPerLine } from "@/lib/cart-limits";
import {
  changeQuantity,
  removeItem,
  type CartResult,
} from "@/server/cart-actions";

type CartLineControlsProps = {
  itemId: string;
  name: string;
  quantity: number;
};

export function CartLineControls({
  itemId,
  name,
  quantity,
}: CartLineControlsProps) {
  const [isPending, startTransition] = useTransition();
  const [error, setError] = useState("");

  function run(action: () => Promise<CartResult>) {
    startTransition(async () => {
      try {
        const result = await action();
        setError(result.ok ? "" : result.message);
      } catch {
        setError("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <div className="flex flex-col gap-2">
      <div className="flex flex-wrap items-center gap-4">
        <Button
          variant="secondary"
          aria-label={`One less ${name}`}
          disabled={isPending || quantity <= 1}
          onClick={() =>
            run(() => changeQuantity({ itemId, quantity: quantity - 1 }))
          }
        >
          −
        </Button>
        <output className="min-w-6 text-center text-lg font-bold">
          {quantity}
        </output>
        <Button
          variant="secondary"
          aria-label={`One more ${name}`}
          disabled={isPending || quantity >= maxPerLine}
          onClick={() =>
            run(() => changeQuantity({ itemId, quantity: quantity + 1 }))
          }
        >
          +
        </Button>
        <button
          type="button"
          aria-label={`Remove ${name}`}
          disabled={isPending}
          onClick={() => run(() => removeItem({ itemId }))}
          className="min-h-12 cursor-pointer px-2 underline disabled:opacity-50"
        >
          Remove
        </button>
      </div>
      <p role="status" className="text-sm text-error">
        {error}
      </p>
    </div>
  );
}
