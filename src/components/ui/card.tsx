import type { ComponentProps } from "react";

export function Card({ className = "", ...props }: ComponentProps<"div">) {
  return (
    <div
      className={`rounded-2xl border border-beige bg-white p-6 shadow-sm transition-shadow hover:shadow-md ${className}`}
      {...props}
    />
  );
}
