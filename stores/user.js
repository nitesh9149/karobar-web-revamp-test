import { REGION } from "@/config/region";
import { TOKEN_KEY } from "@/data/constants";
import { getUser } from "@/features/user/services";
import { snakeToCamelCase } from "@/utils";
import Cookies from "js-cookie";
import { create } from "zustand";

const useUserStore = create((set) => ({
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
}));

export { useUserStore };
