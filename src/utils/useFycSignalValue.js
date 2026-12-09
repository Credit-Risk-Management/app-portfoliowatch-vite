import { useSyncExternalStore } from 'react';

/**
 * Read an FYC Signal in React (Preact signals without the signals compile plugin).
 */
export function useFycSignalValue(signal) {
  return useSyncExternalStore(
    (onStoreChange) => signal.subscribe(() => onStoreChange()),
    () => signal.value,
    () => signal.value,
  );
}