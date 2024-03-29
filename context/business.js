"use client";

import React, { createContext, useContext, useState } from "react";

const BusinessContext = createContext(null);

function BusinessProvider({ children, businesses }) {
  const [business, setBusiness] = useState(businesses[0] ?? null);
  return (
    <BusinessContext.Provider value={{ business, setBusiness }}>
      {children}
    </BusinessContext.Provider>
  );
}

export function useBusiness() {
  const context = useContext(BusinessContext);
  if (!context) {
    throw new Error("useBusiness can only be used within <BusinessProvider/>");
  }
  return context;
}

export { BusinessProvider };
