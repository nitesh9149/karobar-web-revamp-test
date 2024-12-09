import mixpanel from "@/lib/mixpanel";
import { AMOUNT_VISIBILITY_KEY } from "@/data/constants";
import { useState, useEffect, useContext, createContext } from "react";

const AmountVisibilityContext = createContext();

function AmountVisibilityProvider({ children }) {
  const [amountVisibility, setAmountVisibility] = useState(
    () => JSON.parse(localStorage.getItem(AMOUNT_VISIBILITY_KEY)) ?? true
  );

  useEffect(() => {
    localStorage.setItem(AMOUNT_VISIBILITY_KEY, amountVisibility);
  }, [amountVisibility]);

  const toggleAmountVisibility = () => {
    const value = !amountVisibility;
    mixpanel.trackShowHideHomepageStats(amountVisibility);
    setAmountVisibility(value);
  };

  return (
    <AmountVisibilityContext.Provider
      value={{ amountVisibility, toggleAmountVisibility }}
    >
      {children}
    </AmountVisibilityContext.Provider>
  );
}

function useAmountVisibility() {
  const context = useContext(AmountVisibilityContext);
  if (!context) {
    throw new Error(
      "useAmountVisibility can only be used within <AmountVisibilityProvider/>"
    );
  }
  return context;
}

export { AmountVisibilityProvider, useAmountVisibility };
