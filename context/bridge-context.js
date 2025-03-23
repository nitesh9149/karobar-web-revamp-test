import { createContext, useContext } from "react";

const BridgeContext = createContext(null);

function BridgeContextProvider({ value, children }) {
  return (
    <BridgeContext.Provider value={value}>{children}</BridgeContext.Provider>
  );
}

function useBridgeContext() {
  const context = useContext(BridgeContext);
  if (!context) {
    throw new Error(
      "useBridgeContext can only be used within <BridgeContextProvider/>",
    );
  }
  return context;
}

export { BridgeContext, BridgeContextProvider, useBridgeContext };
