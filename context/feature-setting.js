import React, { createContext, useContext, useState } from "react";

const FeatureSettingContext = createContext();

function FeatureSettingProvider({ children }) {
  const [featureSetting, setFeatureSetting] = useState({});
  return (
    <FeatureSettingContext.Provider
      value={{ featureSetting, setFeatureSetting }}
    >
      {children}
    </FeatureSettingContext.Provider>
  );
}

function useFeatureSetting() {
  const context = useContext(FeatureSettingContext);
  if (!context) {
    throw new Error(
      "useFeatureSetting must be used within <FeatureSettingProvider/>"
    );
  }
  return context;
}

export { FeatureSettingProvider, useFeatureSetting };
