import { createContext, useContext, useEffect, useState } from "react";

const ThermalPrintContext = createContext(null);

export const ThermalPrintProvider = ({ children }) => {
  const [device, setDevice] = useState(null);
  const [services, setServices] = useState([]);

  return (
    <ThermalPrintContext.Provider
      value={{ device, setDevice, services, setServices }}
    >
      {children}
    </ThermalPrintContext.Provider>
  );
};

export const useThermalPrint = () => useContext(ThermalPrintContext);
