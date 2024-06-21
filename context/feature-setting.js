import { FEATURE_SETTING_KEY } from "@/data/constants";
import { createContext, useContext, useRef } from "react";
import { createStore, useStore } from "zustand";
import { persist } from "zustand/middleware";

const createFeatureSettingsStore = (initProps) => {
  console.log({ initProps });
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
    // const persistedFeatureSetting = JSON.parse(
    //   localStorage.getItem(FEATURE_SETTING_KEY)
    // );

    // let initialFeatureSetting = {};

    // if (persistedFeatureSetting) {
    //   // The order is very important over here
    //   // If the same field has different values (locally/Db)
    //   // then the one that is locally stored should be used
    //   initialFeatureSetting = {
    //     ...featureSetting,
    //     ...persistedFeatureSetting,
    //   };
    // }

    // console.log({
    //   initialFeatureSetting,
    //   featureSetting,
    //   persistedFeatureSetting,
    // });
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
