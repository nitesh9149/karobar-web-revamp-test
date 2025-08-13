import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { getManualOrNumber } from "@/utils";
import { useCallback } from "react";

export function useTranslatedType() {
  const { t } = useTranslation();
  const isPersonalFinance = useBusinessStore(
    (state) => state.business.isPersonalFinance,
  );

  const translator = useCallback(
    ({ type, party }: { type: string; party: boolean }) => {
      const transactionTypeMap: Record<string, string> = {
        [TRANSACTION_TYPE.sale]: "sale",
        [TRANSACTION_TYPE.purchase]: "purchase",
        [TRANSACTION_TYPE.paymentIn]: "paymentIn",
        [TRANSACTION_TYPE.paymentOut]: "paymentOut",
        [TRANSACTION_TYPE.saleReturn]: "salesReturn",
        [TRANSACTION_TYPE.purchaseReturn]: "purchaseReturn",
        [TRANSACTION_TYPE.income]: isPersonalFinance ? "income" : "otherIncome",
        [TRANSACTION_TYPE.expense]: "expense",
        [TRANSACTION_TYPE.quotation]: "quotation",
        [TRANSACTION_TYPE.openingBalance]: "openingBalance",
        [TRANSACTION_TYPE.partyOpeningBalance]: "openingBalance",
        [TRANSACTION_TYPE.addMoney]: "addMoney",
        [TRANSACTION_TYPE.reduceMoney]: "reduceMoney",
        [TRANSACTION_TYPE.transferBalance]: "transferBalance",
        [TRANSACTION_TYPE.addBalance]: "addBalance",
        [TRANSACTION_TYPE.reduceBalance]: "reduceBalance",
        [TRANSACTION_TYPE.adjustBalance]: "adjustBalance",
        [TRANSACTION_TYPE.balanceBd]: "balanceBF",
      };

      if (type === TRANSACTION_TYPE.addBalance && party) {
        return `${t("balanceAdjustment")} (+)`;
      } else if (type === TRANSACTION_TYPE.reduceBalance && party) {
        return `${t("balanceAdjustment")} (-)`;
      }

      return t(transactionTypeMap[type]);
    },
    [isPersonalFinance, t],
  );

  return translator;
}

export function useTranslatedTypeWithNumber() {
  const translator = useTranslatedType();

  return useCallback(
    ({
      type,
      manualNumber,
      number,
      party,
    }: {
      type: string;
      party: boolean;
      manualNumber: string | null;
      number: string | null;
    }) =>
      `${translator({ type, party })} ${getManualOrNumber(manualNumber, number)}`,
    [translator],
  );
}
