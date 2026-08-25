import { region } from "@/config/region";
import { useBusinessStore } from "@/stores/business";

export function usePartyWiseExpenseEnabled() {
  const isPersonalFinance = useBusinessStore(
    (state) => state.business?.isPersonalFinance,
  );

  return region.enablePartyWiseExpenseAndVat && !isPersonalFinance;
}
