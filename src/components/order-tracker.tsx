import {
  getOrderSteps,
  getStatusLabel,
  type Fulfilment,
  type OrderStatus,
} from "@/lib/order-labels";

type OrderTrackerProps = { status: OrderStatus; fulfilment: Fulfilment };

export function OrderTracker({ status, fulfilment }: OrderTrackerProps) {
  const steps = getOrderSteps(fulfilment);
  const current = steps.indexOf(status);

  return (
    <ol id="tracker" className="grid gap-3 sm:grid-cols-5">
      {steps.map((step, index) => {
        const isDone = index < current || status === "DELIVERED";
        const isCurrent = index === current;
        return (
          <li
            key={step}
            aria-current={isCurrent ? "step" : undefined}
            className={`rounded-xl p-4 ${
              isCurrent
                ? "bg-cocoa font-bold text-cream"
                : isDone
                  ? "bg-sage"
                  : "bg-beige text-mocha"
            }`}
          >
            <span aria-hidden="true">{isDone ? "✓ " : `${index + 1}. `}</span>
            {getStatusLabel(step, fulfilment)}
            {isDone && !isCurrent && <span className="sr-only"> (done)</span>}
          </li>
        );
      })}
    </ol>
  );
}
