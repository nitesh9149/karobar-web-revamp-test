import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { useAuth } from "./auth";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { snakeToCamelCase } from "@/utils";

const BusinessContext = createContext(null);

function BusinessProvider({ children }) {
  const { user } = useAuth();

  const [business, setBusiness] = useState(() => {
    const businessIdx = Cookies.get(BUSINESS_IDX);
    const businesses = user.businesses;
    console.log("inside business state", businesses);
    if (!businessIdx) return businesses[0];
    return businesses.find((business) => business.business.idx === businessIdx);
  });

  function setBusinessInfo(data) {
    const formattedData = snakeToCamelCase(data);
    console.log("inside setBusinessInfo", formattedData);
    setBusiness(formattedData);
  }

  useEffect(() => {
    if (business?.business?.idx) {
      Cookies.set(BUSINESS_IDX, business.business.idx);
    }
  }, [business?.business?.idx]);

  return (
    <BusinessContext.Provider value={{ business, setBusinessInfo }}>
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
