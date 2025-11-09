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
    const reconnectBluetoothPrinter = async () => {
      await new Promise((r) => setTimeout(r, 1000)); // small delay
      const ports = await navigator.serial.getPorts();
      const serviceId = localStorage.getItem("lastPrinterServiceId");

      const matching = ports.find(
        (p) => p.getInfo().bluetoothServiceClassId === serviceId,
      );

      if (
        matching &&
        invoiceSettings?.printMode != "usb" &&
        invoiceSettings?.defaultPrintType === "thermal"
      ) {
        try {
          await matching.open({ baudRate: 9600 });
          setDevice(matching);
        } catch (err) {
          console.warn("Auto reconnect failed:", err);
        }
      }
    };

    reconnectBluetoothPrinter();
  }, [invoiceSettings?.printMode, invoiceSettings?.defaultPrintType]);

  return (
    <ThermalPrintContext.Provider
      value={{ device, setDevice, services, setServices }}
    >
      {children}
    </ThermalPrintContext.Provider>
  );
};

export const useThermalPrint = () => useContext(ThermalPrintContext);
