import { createContext, useContext, useState } from "react";

const FeatureSettingContext = createContext();

function FeatureSettingsProvider({
  featureSettings,
  setFeatureSettings,
  children,
}) {
  return (
    <FeatureSettingContext.Provider
      value={{ featureSettings, setFeatureSettings }}
    >
      {children}
    </FeatureSettingContext.Provider>
  );
}

function useFeatureSettings() {
  return useContext(FeatureSettingContext);
}

export { FeatureSettingsProvider, useFeatureSettings };
