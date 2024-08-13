import { AMOUNT_VISIBILITY_KEY } from "@/data/constants";
import {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const AmountVisibilityContext = createContext();

function AmountVisibilityProvider({ children }) {
  const [amountVisibility, setAmountVisibility] = useState(
    () => JSON.parse(localStorage.getItem(AMOUNT_VISIBILITY_KEY)) ?? true
  );

  useEffect(() => {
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
