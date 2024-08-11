import { createContext } from "react";
const bridgeContext = createContext();

function BridgeContextProvider({ value, children }) {
  return (
    <bridgeContext.Provider value={value}>{children}</bridgeContext.Provider>
  );
}

export { bridgeContext, BridgeContextProvider };
