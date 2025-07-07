import { calendarTypes, countries, region } from "@/config/region";
import { PREFERENCES_KEY, TOKEN_KEY } from "@/data/constants";
import { getUser } from "@/features/user/services";
import { snakeToCamelCase } from "@/utils";
import Cookies from "js-cookie";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const initialState = {
  user: null,

  // preferences which are meant to be used only on client side are stored here
  preferences: {
    timeFormat: region.timeFormat,
    dateFormat: region.dateFormat,
    currency: region.defaultCurrency,
    currencyPosition: region.currencyPosition,
    // This is the actual privacyMode which will used for showing/hiding text
    // There is also a privacyMode field inside user -> meta -> userSettings,
    // The privacyMode stored in backend is used for showing/hiding the privacyMode
    // feature in the app. It is also something that shouldn't be frequently updated Since it
    // makes update request to the server
    privacyMode: false,
    // calendarType will be initially null,
    // Once user data loads we will figure out what calendar type to default to.
    calendarType: null,
    numberFormat: region.numberFormat,
    decimalPlace: region.decimalPlace,
  },
};

const useUserStore = create(
  persist(
    (set) => ({
      ...initialState,

      async populateUser() {
        const token = Cookies.get(TOKEN_KEY);

        if (token) {
          const user = await getUser();

          const isUserCountryNepal =
            user?.country?.name === countries.nepal.name;

          set((state) => {
            const hasPreferredCalendarType = Boolean(
              state.preferences.calendarType,
            );

            return {
              user: {
                ...state.user,
                ...snakeToCamelCase(user),
                // use empty string as a fallback for migrated user
                fullName: user.full_name ?? "",
              },

              ...(hasPreferredCalendarType
                ? {}
                : {
                    preferences: {
                      ...state.preferences,
                      calendarType: isUserCountryNepal
                        ? calendarTypes.bs
                        : region.calendarType,
                    },
                  }),
            };
          });
        }
      },

      updateUserPreferences(data) {
        set((state) => ({ preferences: { ...state.preferences, ...data } }));
      },

      async updateUserInfo(data) {
        const formattedData = snakeToCamelCase(data);
        const isUserCountryNepal =
          formattedData?.country?.name === countries.nepal.name;

        if (formattedData.token) {
          Cookies.set(TOKEN_KEY, data.token, {
            expires: 30,
            domain: process.env.NEXT_PUBLIC_COOKIE_DOMAIN,
          });
        }

        set((state) => {
          const hasPreferredCalendarType = Boolean(
            state?.preferences?.calendarType,
          );

          return {
            user: {
              ...state.user,
              ...formattedData,
            },
            ...(hasPreferredCalendarType
              ? {}
              : {
                  preferences: {
                    ...state.preferences,
                    calendarType: isUserCountryNepal
                      ? calendarTypes.bs
                      : region.calendarType,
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
            // If user has removed preferences from localstorage, use default preferences
            ...state.preferences,
            ...persistedState,
          },
        };
      },
    },
  ),
);

export { useUserStore };
