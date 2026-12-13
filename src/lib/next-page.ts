// After login, go only to pages we know. This blocks links to fake websites.
export function getNextPage(value: unknown) {
  return value === "/checkout" ? "/checkout" : "/account";
}
