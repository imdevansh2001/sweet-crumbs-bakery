export const timeSlots = ["9 am to 12 pm", "12 pm to 4 pm", "4 pm to 8 pm"];

const daysAhead = 14;

// The next 14 days in India, starting tomorrow, such as "2026-12-03".
export function getOrderDates(now = new Date()) {
  const today = new Intl.DateTimeFormat("en-CA", {
    timeZone: "Asia/Kolkata",
  }).format(now);

  return Array.from({ length: daysAhead }, (_, index) => {
    const date = new Date(`${today}T00:00:00Z`);
    date.setUTCDate(date.getUTCDate() + index + 1);
    return date.toISOString().slice(0, 10);
  });
}

export function formatOrderDate(date: string | Date) {
  return new Intl.DateTimeFormat("en-IN", {
    weekday: "short",
    day: "numeric",
    month: "short",
    year: "numeric",
    timeZone: "UTC",
  }).format(new Date(date));
}
