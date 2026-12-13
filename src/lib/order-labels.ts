export type Fulfilment = "DELIVERY" | "PICKUP";

export type OrderStatus =
  | "PENDING"
  | "CONFIRMED"
  | "PREPARING"
  | "READY_FOR_PICKUP"
  | "OUT_FOR_DELIVERY"
  | "DELIVERED"
  | "CANCELLED";

// The steps of an order, in the order they happen.
export function getOrderSteps(fulfilment: Fulfilment): OrderStatus[] {
  return [
    "PENDING",
    "CONFIRMED",
    "PREPARING",
    fulfilment === "PICKUP" ? "READY_FOR_PICKUP" : "OUT_FOR_DELIVERY",
    "DELIVERED",
  ];
}

const statusLabels: Record<OrderStatus, string> = {
  PENDING: "Order received",
  CONFIRMED: "Confirmed",
  PREPARING: "Preparing",
  READY_FOR_PICKUP: "Ready for pickup",
  OUT_FOR_DELIVERY: "Out for delivery",
  DELIVERED: "Delivered",
  CANCELLED: "Cancelled",
};

export function getStatusLabel(status: OrderStatus, fulfilment: Fulfilment) {
  if (status === "DELIVERED" && fulfilment === "PICKUP") return "Picked up";
  return statusLabels[status];
}

const paymentLabels: Record<string, string> = {
  RAZORPAY: "Online",
  CASH_ON_DELIVERY: "Cash",
  PENDING: "not paid yet",
  PAID: "paid",
  FAILED: "failed",
  REFUNDED: "refunded",
};

export function getPaymentLabel(method: string, status: string) {
  return `${paymentLabels[method]}, ${paymentLabels[status]}`;
}
