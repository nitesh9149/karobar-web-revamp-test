import { region } from "@/config/region";
import { useBusinessStore } from "@/stores/business";
import { useRemoteFeatureEnabled } from "./use-remote-feature-flag";

export function usePartyWiseExpenseEnabled() {
  const isRemoteEnabled = useRemoteFeatureEnabled("party_in_expense");

  const isPersonalFinance = useBusinessStore(
    (state) => state.business?.isPersonalFinance,
  );

  return (
    region.enablePartyWiseExpenseAndVat && isRemoteEnabled && !isPersonalFinance
  );
}
