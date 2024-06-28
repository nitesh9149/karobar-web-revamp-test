import React, { createContext, useCallback, useContext, useState } from "react";
import { REGION } from "@/config/region";

const PreferencesContext = createContext();

function getInitialPreferences() {
  return {
    dateFormat: REGION.dateFormat,
    currency: REGION.defaultCurrency,
    currencyPosition: REGION.currencyPosition,
    calendarType: REGION.calendarType,
    numberFormat: REGION.numberFormat,
    decimalPlace: REGION.decimalPlace,
  };
}

function PreferencesProvider({ children }) {
  const [preferences, set] = useState(getInitialPreferences);

  const setPreferences = useCallback((preference) => {
    set((preferences) => ({ ...preferences, ...preference }));
  }, []);

  return (
    <PreferencesContext.Provider value={{ preferences, setPreferences }}>
      {children}
    </PreferencesContext.Provider>
  );
}

function usePreferences() {
  const preferences = useContext(PreferencesContext);
  if (!preferences) {
    throw new Error(
      "usePreferences can only be used within <PreferencesProvider/>"
    );
  }
  return preferences;
}

// There are all the available options for preferences

export { usePreferences, PreferencesProvider };
