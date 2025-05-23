import { useBusinessStore } from "@/stores/business";
import { createContext, useContext, useState } from "react";

const ThermalPrintContext = createContext(null);

export const ThermalPrintProvider = ({ children }) => {
  const [device, setDevice] = useState(null);
  const [services, setServices] = useState([]);

  const { invoiceSettings } = useBusinessStore((state) => ({
    invoiceSettings: state?.settings?.invoiceSettings,
  }));

  if (
    invoiceSettings?.printMode != "usb" &&
    invoiceSettings?.defaultPrintType === "thermal"
  ) {
    //  if Bluetooth gets disconnected
    device?.addEventListener("gattserverdisconnected", () => {
      setDevice(null);
      setServices([]);
    });
  }

  return (
    <ThermalPrintContext.Provider
      value={{ device, setDevice, services, setServices }}
    >
      {children}
    </ThermalPrintContext.Provider>
  );
};

export const useThermalPrint = () => useContext(ThermalPrintContext);
