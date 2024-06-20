import { INVENTORY_SETTINGS_KEY } from "@/data/constants";
import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";

const InventorySettingsContext = createContext();

function InventorySettingsProvider({ children }) {
  const [inventorySettings, set] = useState(() => {
    return JSON.parse(localStorage.getItem(INVENTORY_SETTINGS_KEY)) || {};
  });

  const updateInventorySettings = useCallback((setting) => {
    set((settings) => ({ ...settings, ...setting }));
  }, []);

  useEffect(() => {
    localStorage.setItem(
      INVENTORY_SETTINGS_KEY,
      JSON.stringify(inventorySettings)
    );
  }, [inventorySettings]);

  return (
    <InventorySettingsContext.Provider
      value={{ inventorySettings, updateInventorySettings }}
    >
      {children}
    </InventorySettingsContext.Provider>
  );
}

function useInventorySettings() {
  const settings = useContext(InventorySettingsContext);
  if (!settings) {
    throw new Error(
      "useInventorySettings can only be used within <InventorySettingsProvider/>"
    );
  }
  return settings;
}

export { InventorySettingsProvider, useInventorySettings };
