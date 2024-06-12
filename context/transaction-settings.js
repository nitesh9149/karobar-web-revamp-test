import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { TRANSACTION_SETTINGS_KEY } from "@/data/constants";

const TransactionSettingsContext = createContext();

function TransactionSettingsProvider({ children }) {
  const [transactionSettings, set] = useState(() => {
    return JSON.parse(localStorage.getItem(TRANSACTION_SETTINGS_KEY)) || {};
  });

  const updateTransactionSettings = useCallback((setting) => {
    set((settings) => ({ ...settings, ...setting }));
  }, []);

  useEffect(() => {
    localStorage.setItem(
      TRANSACTION_SETTINGS_KEY,
      JSON.stringify(transactionSettings)
    );
  }, [transactionSettings]);

  return (
    <TransactionSettingsContext.Provider
      value={{ transactionSettings, updateTransactionSettings }}
    >
      {children}
    </TransactionSettingsContext.Provider>
  );
}

function useTransactionSettings() {
  const settings = useContext(TransactionSettingsContext);
  if (!settings) {
    throw new Error(
      "useTransactionSettings can only be used within <TransactionSettingsProvider/>"
    );
  }
  return settings;
}

export { TransactionSettingsProvider, useTransactionSettings };
