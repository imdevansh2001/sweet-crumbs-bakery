import { useSyncExternalStore } from "react";

const subscribe = () => () => {};

// False until the page's code is running in the browser.
export function usePageReady() {
  return useSyncExternalStore(
    subscribe,
    () => true,
    () => false,
  );
}
