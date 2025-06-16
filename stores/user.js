import { calendarTypes, countries, REGION } from "@/config/region";
import { PREFERENCES_KEY, TOKEN_KEY } from "@/data/constants";
import { getArchiveBusinesses } from "@/features/business/services";
import { getUser } from "@/features/user/services";
import { snakeToCamelCase } from "@/utils";
import { addMinutes } from "date-fns";
import Cookies from "js-cookie";
import { create } from "zustand";
import { persist } from "zustand/middleware";

const initialState = {
  user: null,

  // preferences which are meant to be used only on client side are stored here
  preferences: {
    timeFormat: REGION.timeFormat,
    dateFormat: REGION.dateFormat,
    currency: REGION.defaultCurrency,
    currencyPosition: REGION.currencyPosition,
    // This is the actual privacyMode which will used for showing/hiding text
    // There is also a privacyMode field inside user -> meta -> userSettings,
    // The privacyMode stored in backend is used for showing/hiding the privacyMode
    // feature in the app. It is also something that shouldn't be frequently updated Since it
    // makes update request to the server
    privacyMode: false,
    // calendarType will be initially null,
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

        if (token) {
          const userPromise = getUser();

          const archivedBusinessesPromise = getArchiveBusinesses();

          const [user, archivedBusinessesData] = await Promise.all([
            userPromise,
            archivedBusinessesPromise,
          ]);

          const archivedBusinesses = archivedBusinessesData.businesses?.map(
            (business) => business.business,
          );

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
                archivedBusinesses: snakeToCamelCase(archivedBusinesses),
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
                        : REGION.calendarType,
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

        let archivedBusinessesData;

        if (formattedData.token) {
          Cookies.set(TOKEN_KEY, data.token, {
            expires: 30,
            domain: process.env.NEXT_PUBLIC_COOKIE_DOMAIN,
          });

          archivedBusinessesData = await getArchiveBusinesses();
        }

        const archivedBusinesses = archivedBusinessesData?.businesses?.map(
          (business) => business.business,
        );

        set((state) => {
          const hasPreferredCalendarType = Boolean(
            state?.preferences?.calendarType,
          );

          return {
            user: {
              ...state.user,
              ...formattedData,
              archivedBusinesses: snakeToCamelCase(archivedBusinesses),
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
