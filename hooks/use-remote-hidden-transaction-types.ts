import { useMemo } from "react";
import { TRANSACTION_TYPE } from "@/features/transaction/constants";
import { useRemoteFeatureEnabled } from "./use-remote-feature-flag";

/**
 * Transaction types whose remote feature flag is off or missing for the
 * user's country. Filter, sort and type dropdowns leave these out.
 */
export function useRemoteHiddenTransactionTypes(): string[] {
  const isDeliveryNoteEnabled = useRemoteFeatureEnabled("delivery_note");
  const isSalesPurchaseOrderEnabled = useRemoteFeatureEnabled(
    "sales_purchase_order",
  );

  return useMemo(
    () => [
      ...(isDeliveryNoteEnabled ? [] : [TRANSACTION_TYPE.deliveryNote]),
      ...(isSalesPurchaseOrderEnabled
        ? []
        : [TRANSACTION_TYPE.salesOrder, TRANSACTION_TYPE.purchaseOrder]),
    ],
    [isDeliveryNoteEnabled, isSalesPurchaseOrderEnabled],
  );
}

type TransactionTypeOption = { value: unknown } | null | undefined | false;

/**
 * Drops the options for hidden transaction types. An option whose value is a
 * list of types (an "all transactions" option) keeps only the visible ones.
 * Empty entries are passed through for lists that filter them later.
 */
export function withoutHiddenTransactionTypes<T extends TransactionTypeOption>(
  options: T[],
  hiddenTypes: string[],
): T[] {
  if (hiddenTypes.length === 0) return options;

  const isHidden = (value: unknown) =>
    typeof value === "string" && hiddenTypes.includes(value);

  return options
    .filter((option) => !option || !isHidden(option.value))
    .map((option) =>
      option && Array.isArray(option.value)
        ? { ...option, value: option.value.filter((v) => !isHidden(v)) }
        : option,
    );
}
