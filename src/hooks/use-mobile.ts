import * as React from 'react';

export const MOBILE_BREAKPOINT = 768;

const subscribeToBreakpoint = (onChange: () => void): (() => void) => {
  const mql = window.matchMedia(`(max-width: ${MOBILE_BREAKPOINT - 1}px)`);
  mql.addEventListener('change', onChange);
  return () => mql.removeEventListener('change', onChange);
};

const isBelowBreakpoint = (): boolean => window.innerWidth < MOBILE_BREAKPOINT;

// The server has no viewport; React re-reads the real width after hydration.
const isBelowBreakpointOnServer = (): boolean => false;

export const useIsMobile = (): boolean =>
  React.useSyncExternalStore(subscribeToBreakpoint, isBelowBreakpoint, isBelowBreakpointOnServer);
