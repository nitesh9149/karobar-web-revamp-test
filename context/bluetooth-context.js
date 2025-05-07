import { createContext, useContext, useState } from "react";

const BluetoothContext = createContext(null);

export const BluetoothProvider = ({ children }) => {
  const [device, setDevice] = useState(null);
  const [services, setServices] = useState([]);

  // if Bluetooth gets disconnected
  device?.addEventListener("gattserverdisconnected", () => {
    setDevice(null);
    setServices([]);
  });

  return (
    <BluetoothContext.Provider
      value={{ device, setDevice, services, setServices }}
    >
      {children}
    </BluetoothContext.Provider>
  );
};

export const useBluetooth = () => useContext(BluetoothContext);
