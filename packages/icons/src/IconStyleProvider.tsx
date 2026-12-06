import { createContext, useContext, useMemo, type ReactNode } from 'react';
import type { IconStyle } from './types';

const IconStyleContext = createContext<IconStyle>('bold');

/**
 * Mirrors the `icon-style` variable of the `Icon` collection in
 * Foundation – Core: set it once and every `<Icon>` underneath follows.
 * Without a provider icons use Bold, the collection's default mode.
 */
export function IconStyleProvider({ style, children }: { style: IconStyle; children: ReactNode }) {
  const value = useMemo(() => style, [style]);
  return <IconStyleContext.Provider value={value}>{children}</IconStyleContext.Provider>;
}

export function useIconStyle(): IconStyle {
  return useContext(IconStyleContext);
}

export { IconStyleContext };
