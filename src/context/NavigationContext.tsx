import React, { createContext, useContext } from 'react';

interface NavigationContextValue {
  navigateToSection: (targetPathOrHash: string) => void;
}

const NavigationContext = createContext<NavigationContextValue>({
  navigateToSection: () => {},
});

export const NavigationProvider: React.FC<{
  navigateToSection: (targetPathOrHash: string) => void;
  children: React.ReactNode;
}> = ({ navigateToSection, children }) => {
  return (
    <NavigationContext.Provider value={{ navigateToSection }}>
      {children}
    </NavigationContext.Provider>
  );
};

export function usePortfolioNavigation() {
  return useContext(NavigationContext);
}
