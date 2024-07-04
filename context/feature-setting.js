import { FEATURE_SETTING_KEY } from "@/data/constants";
import { createContext, useContext, useRef } from "react";
import { createStore, useStore } from "zustand";
import { persist } from "zustand/middleware";

const createFeatureSettingsStore = (initProps) => {
  return createStore(
    persist(
      (set) => ({
        ...initProps,
        updatePartySetting: (updates) =>
          set((state) => ({
            partySettings: {
              ...state.partySettings,
              ...updates,
            },
          })),
        updateInventorySetting: (updates) =>
          set((state) => ({
            inventorySettings: {
              ...state.inventorySettings,
              ...updates,
            },
          })),
        updateTransactionSetting: (updates) =>
          set((state) => ({
            transactionSettings: {
              ...state.transactionSettings,
              ...updates,
            },
          })),
        updateInvoiceSetting: (updates) =>
          set((state) => ({
            invoiceSettings: {
              ...state.invoiceSettings,
              ...updates,
            },
          })),
      }),
      {
        name: FEATURE_SETTING_KEY,
      }
    )
  );
};

const FeatureSettingContext = createContext();

function FeatureSettingProvider({ featureSetting, children }) {
  const storeRef = useRef();

  if (!storeRef.current) {
    const persistedFeatureSetting = JSON.parse(
      localStorage.getItem(FEATURE_SETTING_KEY)
    );

    let initialFeatureSetting = {};

    if (persistedFeatureSetting) {
      // The order is very important over here
      // If the same field has different values (locally/Db)
      // then the one that is locally stored should be used
      initialFeatureSetting = {
        ...featureSetting,
        ...persistedFeatureSetting,
      };

      console.log({ initialFeatureSetting });
    }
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
