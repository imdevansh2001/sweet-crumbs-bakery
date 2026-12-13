const rupees = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 2,
  trailingZeroDisplay: "stripIfInteger",
});

export function formatPaise(paise: number) {
  return rupees.format(paise / 100);
}
