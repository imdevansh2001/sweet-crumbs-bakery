"use client";

import { useState, useTransition } from "react";
import { Button } from "@/components/ui/button";
import { cancelOrder } from "@/server/order-actions";

export function CancelOrderButton({ orderNumber }: { orderNumber: string }) {
  const [isAsking, setIsAsking] = useState(false);
  const [message, setMessage] = useState("");
  const [isPending, startTransition] = useTransition();

  function handleCancel() {
    startTransition(async () => {
      try {
        const result = await cancelOrder(orderNumber);
        setMessage(result.message);
        if (result.ok) setIsAsking(false);
      } catch {
        setMessage("Something went wrong. Please try again.");
      }
    });
  }

  return (
    <div className="flex flex-col items-start gap-3">
      {isAsking ? (
        <>
          <p>Cancel this order? You can’t undo this.</p>
          <div className="flex flex-wrap gap-4">
            <Button id="confirm-cancel" disabled={isPending} onClick={handleCancel}>
              {isPending ? "Cancelling…" : "Yes, cancel it"}
            </Button>
            <Button
              variant="secondary"
              disabled={isPending}
              onClick={() => setIsAsking(false)}
            >
              Keep my order
            </Button>
          </div>
        </>
      ) : (
        <Button
          id="cancel-order"
          variant="secondary"
          onClick={() => setIsAsking(true)}
        >
          Cancel order
        </Button>
      )}
      <p role="status" className="empty:hidden">
        {message}
      </p>
    </div>
  );
}
