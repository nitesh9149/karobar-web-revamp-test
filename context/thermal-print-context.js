import { useBusinessStore } from "@/stores/business";
import { createContext, useContext, useEffect, useState } from "react";

const ThermalPrintContext = createContext(null);

export const ThermalPrintProvider = ({ children }) => {
  const [device, setDevice] = useState(null);
  const [services, setServices] = useState([]);

  const { invoiceSettings } = useBusinessStore((state) => ({
    invoiceSettings: state?.settings?.invoiceSettings,
  }));

  useEffect(() => {
    if (
      invoiceSettings?.printMode != "usb" &&
      invoiceSettings?.defaultPrintType === "thermal" &&
      typeof BluetoothDevice !== "undefined" &&
      device instanceof BluetoothDevice
    ) {
      //  if Bluetooth gets disconnected
      device?.addEventListener("gattserverdisconnected", () => {
        setDevice(null);
        setServices([]);
      });
    }
  }, [device, invoiceSettings]);

  return (
    <ThermalPrintContext.Provider
      value={{ device, setDevice, services, setServices }}
    >
      {children}
    </ThermalPrintContext.Provider>
  );
};

export const useThermalPrint = () => useContext(ThermalPrintContext);
