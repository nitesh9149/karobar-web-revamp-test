import React, { createContext, useContext, useState } from "react";
import { useAuth } from "./auth";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { snakeToCamelCase } from "@/utils";

const BusinessContext = createContext(null);

function BusinessProvider({ children }) {
  const { user } = useAuth();
  const [count, setCount] = useState(0);

  const [business, setBusiness] = useState(() => {
    const businessIdx = Cookies.get(BUSINESS_IDX);
    const businesses = user.businesses;
    console.log({ businessIdx, businesses });
    if (!businessIdx) return null;
    return businesses.find((business) => business.business.idx === businessIdx);
  });

  function setBusinessInfo(data) {
    const formattedData = snakeToCamelCase(data);
    if (formattedData?.business?.idx) {
      Cookies.set(BUSINESS_IDX, formattedData.business.idx, { expires: 30 });
    }
    setBusiness(formattedData);
  }

  return (
    <BusinessContext.Provider
      value={{ count, setCount, business, setBusinessInfo }}
    >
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
