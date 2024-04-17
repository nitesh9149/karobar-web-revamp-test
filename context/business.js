"use client";

import React, { createContext, useContext, useState } from "react";
import { useAuth } from "./auth";

const BusinessContext = createContext(null);

function BusinessProvider({ children }) {
  const { user } = useAuth();
  const [business, setBusiness] = useState(user?.businesses?.[0] ?? null);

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
