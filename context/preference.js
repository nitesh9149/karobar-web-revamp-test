import React, {
  createContext,
  useCallback,
  useContext,
  useEffect,
  useState,
} from "react";
import { REGION } from "@/config/region";
import { PREFERENCES_KEY } from "@/data/constants";

const PreferencesContext = createContext();

function getInitialPreferences() {
  // If user doesn't have custom preferences,
  // then we are going to fallback to default Preferences
  const preferences = JSON.parse(localStorage.getItem(PREFERENCES_KEY));
  console.log({ preferences });

  if (preferences) {
    // we are storing language as an object in preferences, so we
    // need to make sure that the object that is stored as a state in preferences
    // and the object we have available in languageOptions point to the same place in
    // memory
    preferences.language = REGION.languages.find(
      (language) => language.languageCode === preferences.language.languageCode
    );

    // Same thing for currency
    preferences.currency = REGION.currencies.find(
      (currency) => currency.code === preferences.currency.code
    );

    return preferences;
  }

  return {
    dateFormat: REGION.dateFormat,
    language: REGION.defaultLanguage,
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

  useEffect(() => {
    localStorage.setItem(PREFERENCES_KEY, JSON.stringify(preferences));
  }, [preferences]);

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
const dateFormats = {
  yyyymmdd: "yyyy MMM dd",
  ddmmyyyy: "dd MMM yyyy",
  yyyymmddHyphen: "yyyy-MM-dd",
  yyyymmddSlash: "yyyy/MM/dd",
  mmddyyyy: "MM/dd/yyyy",
  mmmddyyyy: "MMM dd, yyyy",
};

const calendarTypes = {
  bs: "B.S.",
  ad: "A.D.",
};

const numberFormats = {
  indian: "10,00,000",
  western: "1,000,000",
};

const currencyPositions = {
  start: "Start",
  western: "End",
};

const decimalPlaces = {
  0: "12",
  1: "12.3",
  2: "12.35",
  3: "12.357",
};

export {
  dateFormats,
  calendarTypes,
  numberFormats,
  currencyPositions,
  decimalPlaces,
  usePreferences,
  PreferencesProvider,
};
