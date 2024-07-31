import { BUSINESS_IDX } from "@/data/constants";
import { getBusinessDetail } from "@/features/business/services";
import { snakeToCamelCase } from "@/utils";
import Cookies from "js-cookie";
import { create } from "zustand";

const useBusinessStore = create((set) => ({
  business: null,
  featureSettings: null,
  isSwitchingBusiness: false,

  async populateBusinessAndFeatureSettings() {
    const businessIdx = Cookies.get(BUSINESS_IDX);

    try {
      if (businessIdx) {
        const data = await getBusinessDetail(businessIdx);
        const { meta, ...businessFields } = snakeToCamelCase(data);
        set({ business: businessFields, featureSettings: meta });
      }
    } catch (error) {
      console.log({ error });
    }
  },
}));

export { useBusinessStore };
