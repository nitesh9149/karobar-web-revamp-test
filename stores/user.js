import { REGION } from "@/config/region";
import { PREFERENCES_KEY, TOKEN_KEY } from "@/data/constants";
import { getUser } from "@/features/user/services";
import { snakeToCamelCase } from "@/utils";
import Cookies from "js-cookie";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const useUserStore = create(
  persist(
    (set) => ({
      user: null,
      isUserLoading: true,
      preferences: {
        dateFormat: REGION.dateFormat,
        currency: REGION.defaultCurrency,
        currencyPosition: REGION.currencyPosition,
        calendarType: REGION.calendarType,
        numberFormat: REGION.numberFormat,
        decimalPlace: REGION.decimalPlace,
      },

      async populateUser() {
        const token = Cookies.get(TOKEN_KEY);
        try {
          if (token) {
            set({ isUserLoading: true });

            const user = await getUser(token);

            set((state) => ({
              user: {
                ...state.user,
                ...snakeToCamelCase(user),
              },
              isUserLoading: false,
            }));
          }
        } catch (error) {
          set({ isUserLoading: false });
        }
      },

      updateUserPreferences(data) {
        set((state) => ({ preferences: { ...state.preferences, ...data } }));
      },

      updateUserInfo(data) {
        const formattedData = snakeToCamelCase(data);
        if (formattedData.token) {
          Cookies.set(TOKEN_KEY, data.token, { expires: 30 });
        }
        set((state) => ({ user: { ...state.user, ...formattedData } }));
      },
    }),
    {
      name: PREFERENCES_KEY,
      partialize: (state) => state.preferences,
      merge: (persistedState, state) => {
        return {
          ...state,
          preferences: {
            // fallback to default preferences, If user has removed preferences from localstorage
            ...state.preferences,
            ...persistedState,
          },
        };
      },
    }
  )
);

export { useUserStore };
