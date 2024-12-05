import { AMOUNT_VISIBILITY_KEY } from "@/data/constants";
import mixpanel from "@/lib/mixpanel";
import {
  useState,
  useEffect,
  useCallback,
  useContext,
  createContext,
} from "react";

const AmountVisibilityContext = createContext();

function AmountVisibilityProvider({ children }) {
  const [amountVisibility, setAmountVisibility] = useState(
    () => JSON.parse(localStorage.getItem(AMOUNT_VISIBILITY_KEY)) ?? true
  );

  useEffect(() => {
    mixpanel.trackShowHideHomepageStats(amountVisibility);
    localStorage.setItem(AMOUNT_VISIBILITY_KEY, amountVisibility);
  }, [amountVisibility]);

  const toggleAmountVisibility = useCallback(() => {
    setAmountVisibility((prev) => !prev);
  }, []);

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
