// @vitest-environment jsdom
import { cleanup, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import { OrderTracker } from "@/components/order-tracker";
import { ProductOptions } from "@/components/product-options";
import { TextField } from "@/components/ui/text-field";
import { addToCart } from "@/server/cart-actions";

vi.mock("@/server/cart-actions", () => ({ addToCart: vi.fn() }));

beforeEach(() => vi.mocked(addToCart).mockReset());
afterEach(cleanup);

const variants = [
  { id: "v1", label: "500 g", eggType: "EGG" as const, pricePaise: 74900, stock: 3 },
  { id: "v2", label: "1 kg", eggType: "EGGLESS" as const, pricePaise: 149900, stock: 0 },
];
const customizations = [
  { id: "c1", group: "Flavor", label: "Chocolate", extraPaise: 0 },
  { id: "c2", group: "Flavor", label: "Hazelnut", extraPaise: 10000 },
];

describe("product choices", () => {
  it("works out the price and stops at the stock", () => {
    render(<ProductOptions variants={variants} customizations={customizations} isCake />);
    const total = () => document.querySelector("#total")?.textContent;
    const more = screen.getByLabelText("One more") as HTMLButtonElement;

    expect(total()).toBe("₹749");
    fireEvent.change(screen.getByLabelText("Flavor"), { target: { value: "c2" } });
    expect(total()).toBe("₹849");
    for (let i = 0; i < 5; i++) fireEvent.click(more);
    expect(total()).toBe("₹2,547");
    expect(more.disabled).toBe(true);
  });

  it("sends choices but no price to the server", async () => {
    vi.mocked(addToCart).mockResolvedValue({ ok: true, message: "Added." });
    render(<ProductOptions variants={variants} customizations={customizations} isCake />);
    fireEvent.click(screen.getByText("Add to cart"));
    await screen.findByText("View cart");
    expect(addToCart).toHaveBeenCalledWith({
      variantId: "v1",
      customizationIds: ["c1"],
      quantity: 1,
      cakeMessage: "",
      instructions: "",
    });
  });

  it("can't sell a sold-out product", () => {
    render(<ProductOptions variants={[variants[1]]} customizations={[]} isCake={false} />);
    expect((screen.getByText("Sold out") as HTMLButtonElement).disabled).toBe(true);
  });
});

describe("form box", () => {
  it("connects the error to the box", () => {
    render(<TextField id="pin" label="PIN code" error="Wrong PIN" />);
    const box = screen.getByLabelText("PIN code");
    expect(box.getAttribute("aria-invalid")).toBe("true");
    expect(box.getAttribute("aria-describedby")).toBe("pin-error");
    expect(screen.getByText("Wrong PIN").id).toBe("pin-error");
  });
});

describe("order tracker", () => {
  it("shows the current step", () => {
    render(<OrderTracker status="PREPARING" fulfilment="PICKUP" />);
    const current = document.querySelector("[aria-current=step]");
    expect(current?.textContent).toContain("Preparing");
    expect(screen.getByText(/Ready for pickup/)).toBeTruthy();
  });
});
