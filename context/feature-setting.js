import { createContext, useContext, useRef } from "react";
import { createStore, useStore } from "zustand";

const createFeatureSettingsStore = (initProps) => {
  return createStore((set) => ({
    ...initProps,
    updatePartySetting: (updates) =>
      set((state) => ({
        partySettings: {
          ...state.partySettings,
          ...updates,
        },
      })),
  }));
};

const FeatureSettingContext = createContext();

function FeatureSettingProvider({ featureSetting, children }) {
  const storeRef = useRef();

  if (!storeRef.current) {
    storeRef.current = createFeatureSettingsStore(featureSetting);
  }

  return (
    <FeatureSettingContext.Provider value={storeRef.current}>
      {children}
    </FeatureSettingContext.Provider>
  );
}

function useFeatureSetting(selector) {
  const store = useContext(FeatureSettingContext);
  if (!store)
    throw new Error("Missing FeatureSettingContext.Provider in the tree");
  return useStore(store, selector);
}

export { FeatureSettingProvider, useFeatureSetting };
