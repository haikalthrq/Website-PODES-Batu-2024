import { createContext, useContext } from 'react';

export const AccordionContext = createContext(null);

export function useAccordion() {
  const ctx = useContext(AccordionContext);
  if (!ctx) throw new Error('useAccordion must be used within Accordion');
  return ctx;
}
