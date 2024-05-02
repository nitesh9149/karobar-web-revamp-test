import { REGION } from "@/config/region";
import { createContext, useContext, useState } from "react";

const CountryContext = createContext(null);

function CountryProvider({ children }) {
  const [country, setCountry] = useState(REGION.defaultCountry);

  return (
    <CountryContext.Provider value={{ country, setCountry }}>
      {children}
    </CountryContext.Provider>
  );
}

function useSelectedCountry() {
  const context = useContext(CountryContext);
  if (!context) {
    throw new Error(
      "useSelectedCountry can only be used within <CountryProvider/>"
    );
  }
  return context;
}

export { CountryProvider, useSelectedCountry };
