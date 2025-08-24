import { create } from "zustand";
import Cookies from "js-cookie";
import { snakeToCamelCase } from "@/utils";
import { toast } from "@/hooks/use-toast";
import { BUSINESS_IDX } from "@/data/constants";
import { getBusinessDetailWithRolesAndPermissions } from "@/features/business/services";

const useBusinessStore = create((set) => ({
  role: null,
  translatedRole: null,
  business: null,
  isBusinessInfoLoading: false,
  permissions: null,
  settings: null,

  updateBusinessInfo(updatedData) {
    set((state) => ({
      business: {
        ...state.business,
        ...updatedData,
      },
    }));
  },

  async fetchAndPopulateBusinessStore() {
    const businessIdx = Cookies.get(BUSINESS_IDX);
    try {
      if (businessIdx) {
        set({ isBusinessInfoLoading: true });
        const data =
          await getBusinessDetailWithRolesAndPermissions(businessIdx);

        const formattedData = snakeToCamelCase(data);

        const businessMeta = isObjectFormat(formattedData.business.meta.taxRate)
          ? {
              ...formattedData.business.meta,
              taxRate: Object.entries(formattedData.business.meta.taxRate).map(
                ([key, value]) => ({
                  [key]: value,
                }),
              ),
            }
          : formattedData.business.meta;

        set({
          isBusinessInfoLoading: false,
          permissions: formattedData.permissions,
          role: formattedData.roleKey,
          translatedRole: formattedData.role,
          business: {
            ...formattedData.business,
            isPersonalFinance:
              formattedData.business.profileType === "personal",
          },
          settings: businessMeta,
        });
      }
    } catch (error) {
      console.log("error", error);
    }
  },

  async switchBusiness(businessIdx, cb) {
    set({ isBusinessInfoLoading: true });
    try {
      const data = await getBusinessDetailWithRolesAndPermissions(businessIdx);
      const formattedData = snakeToCamelCase(data);
      const businessMeta = isObjectFormat(formattedData.business.meta.taxRate)
        ? {
            ...formattedData.business.meta,
            taxRate: Object.entries(formattedData.business.meta.taxRate).map(
              ([key, value]) => ({
                [key]: value,
              }),
            ),
          }
        : formattedData.business.meta;
      set({
        isBusinessInfoLoading: false,
        permissions: formattedData.permissions,
        role: formattedData.roleKey,
        translatedRole: formattedData.role,
        business: {
          ...formattedData.business,
          isPersonalFinance: formattedData.business.profileType === "personal",
        },
        settings: businessMeta,
      });

      Cookies.set(BUSINESS_IDX, formattedData.business.idx, { expires: 30 });
      cb();
    } catch (error) {
      set({ isBusinessInfoLoading: false });
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? "Something went wrong",
      });
      window.location.reload();
    }
  },

  updatePartySettings(updatedInfo) {
    set((state) => ({
      settings: {
        ...state.settings,
        partySettings: {
          ...state.settings.partySettings,
          ...updatedInfo,
        },
      },
    }));
  },

  updateInvoiceSettings(updates) {
    set((state) => ({
      settings: {
        ...state.settings,
        invoiceSettings: {
          ...state.settings.invoiceSettings,
          ...updates,
        },
      },
    }));
  },

  updateInventorySettings(updates) {
    set((state) => ({
      settings: {
        ...state.settings,
        inventorySettings: {
          ...state.settings.inventorySettings,
          ...updates,
        },
      },
    }));
  },

  updateTransactionSettings(updates) {
    set((state) => ({
      settings: {
        ...state.settings,
        transactionSettings: {
          ...state.settings.transactionSettings,
          ...updates,
        },
      },
    }));
  },
}));

function isObjectFormat(taxRate) {
  return (
    typeof taxRate === "object" && taxRate !== null && !Array.isArray(taxRate)
  );
}

export { useBusinessStore };
