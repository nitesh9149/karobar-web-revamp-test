import { calendarTypes, countries, REGION } from "@/config/region";
import { PREFERENCES_KEY, TOKEN_KEY } from "@/data/constants";
import { getUser } from "@/features/user/services";
import { snakeToCamelCase } from "@/utils";
import Cookies from "js-cookie";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const initialState = {
  user: null,
  isUserLoading: true,
  preferences: {
    dateFormat: REGION.dateFormat,
    currency: REGION.defaultCurrency,
    currencyPosition: REGION.currencyPosition,
    // calendarType will be initially null
    // Once user data loads we will figure out what calendar type to default to.
    calendarType: null,
    numberFormat: REGION.numberFormat,
    decimalPlace: REGION.decimalPlace,
  },
};

const useUserStore = create(
  persist(
    (set) => ({
      ...initialState,

      async populateUser() {
        const token = Cookies.get(TOKEN_KEY);
        try {
          if (token) {
            set({ isUserLoading: true });
            const user = await getUser(token);

            const isUserCountryNepal =
              user?.country?.name === countries.nepal.name;

            set((state) => {
              const hasPreferredCalendarType = Boolean(
                state.preferences.calendarType
              );

              return {
                user: {
                  ...state.user,
                  ...snakeToCamelCase(user),
                },

                ...(hasPreferredCalendarType
                  ? {}
                  : {
                      preferences: {
                        ...state.preferences,
                        calendarType: isUserCountryNepal
                          ? calendarTypes.bs
                          : REGION.calendarType,
                      },
                    }),
                isUserLoading: false,
              };
            });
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
        const isUserCountryNepal =
          formattedData?.country?.name === countries.nepal.name;

        if (formattedData.token) {
          Cookies.set(TOKEN_KEY, data.token, { expires: 30 });
        }

        set((state) => {
          const hasPreferredCalendarType = Boolean(
            state?.preferences?.calendarType
          );

          console.log({ hasPreferredCalendarType });

          return {
            user: { ...state.user, ...formattedData },
            ...(hasPreferredCalendarType
              ? {}
              : {
                  preferences: {
                    ...state.preferences,
                    calendarType: isUserCountryNepal
                      ? calendarTypes.bs
                      : REGION.calendarType,
                  },
                }),
          };
        });
      },

      reset() {
        set(initialState);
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
