import { createContext, useContext } from 'react';

export const PortfolioDataContext = createContext(null);

export function usePortfolioData() {
  return useContext(PortfolioDataContext);
}
