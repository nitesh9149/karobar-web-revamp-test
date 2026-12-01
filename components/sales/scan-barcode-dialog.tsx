import { useFieldArray, useForm } from "react-hook-form";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "../ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormMessage,
} from "../ui/form";
import { Input } from "../ui/input";
import { IconButton } from "../ui/icon-button";
import { CheckIcon, RedCrossIcon } from "../icons";
import { Button, ButtonWithLoader } from "../ui/button";
import { useTranslation } from "@/lib/next-i18next";
import { BodySm } from "../ui/typography";
import { IncreaseOrDecreaseNumberInput } from "@/features/quick-pos/components/increase-decrease-number-input";
import { useEffect, useRef, useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "../ui/tooltip";
import { getInventoryItemSearch } from "@/services/inventory";
import {
  BILLING_RATE_TYPE,
  NO_ITEM_TAX,
  getItemPriceRateType,
  toItemTaxPercent,
} from "./invoice-form-utils";
import { useToast } from "@/hooks/use-toast";
import { useHotKeys } from "@/hooks/use-hot-keys";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { authAxios } from "@/lib/axios";
import { roundOffQuantity } from "@/utils";
import {
  createQuickPosBillingItem,
  withQuickPosItemTotals,
} from "@/features/quick-pos/billing-item-utils";

interface BarcodeItem {
  idx: string;
  name: string;
  code: string;
  count: number;
  sales_price: string;
  purchase_price: string;
  primary_unit_title: string;
  secondary_unit_title: string;
  conversion_rate: string;
  secondary_unit_sales_price: string;
  wholesale_price: string;
  wholesale_quantity: string;
  item_type: string;
  net_quantity: string;
  low_stock: string;
  tax_rate?: string | number | null;
  // the name of the item's tax rate
  tax_code?: string | null;
  sales_price_with_tax?: boolean;
  purchase_price_with_tax?: boolean;
  wholesale_price_with_tax?: boolean;
  secondary_sales_price_with_tax?: boolean;
  partyWiseItemRate?: PartyWiseItemRate | null;
}

// what the party-wise-item-rate endpoint returns for an item
interface PartyWiseItemRate {
  rate?: number | string;
  changed?: boolean;
  secondary_unit?: boolean;
}

interface BarcodeFormValues {
  code: string;
  items: BarcodeItem[];
}

function ScanBarcodeDialog({
  children,
  invoiceForm,
  isQuickPos = false,
  type,
  appendInvoiceItem,
  removeInvoiceItem,
  editMode,
}) {
  const { t } = useTranslation();

  const [isOpenDialog, setIsOpenDialog] = useState(false);
  const triggerRef = useRef<HTMLButtonElement>(null);

  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );

  const enableBarcodeScan = inventorySettings?.enableBarcodeScan ?? false;

  const directBarcodeScan = inventorySettings?.directBarcodeScan;

  // purchase-side documents bill at the item's purchase price
  const isPurchase =
    type === "purchase" ||
    type === "purchase-return" ||
    type === "purchase-order";

  useEffect(() => {
    if (enableBarcodeScan && directBarcodeScan && !editMode) {
      setIsOpenDialog(true);
    }
  }, [enableBarcodeScan, directBarcodeScan, editMode]);

  return (
    <Dialog open={isOpenDialog} onOpenChange={setIsOpenDialog}>
      <DialogTrigger asChild ref={triggerRef}>
        {children}
      </DialogTrigger>
      <DialogContentBordered
        title={t("scanBarcode")}
        onCloseAutoFocus={(e) => {
          e.preventDefault();
          triggerRef.current?.focus();
        }}
      >
        <div>
          <ScanBarcodeDialogContent
            invoiceForm={invoiceForm}
            setIsOpenDialog={setIsOpenDialog}
            isQuickPos={isQuickPos}
            isPurchase={isPurchase}
            inventorySettings={inventorySettings}
            type={type}
            appendInvoiceItem={appendInvoiceItem}
            removeInvoiceItem={removeInvoiceItem}
          />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
}

const ScanBarcodeDialogContent = ({
  invoiceForm,
  setIsOpenDialog,
  isQuickPos = false,
  isPurchase = false,
  inventorySettings,
  type,
  appendInvoiceItem,
  removeInvoiceItem,
}) => {
  const [isSearchingItem, setIsSearchingItem] = useState(false);
  const { t } = useTranslation();

  const { toast } = useToast();
  const partyIdx = invoiceForm?.getValues("party")?.idx;

  const disablePartyWiseItemRate =
    !inventorySettings?.partyWiseItemRate ||
    partyIdx === "cash" ||
    partyIdx === undefined;

  const form = useForm<BarcodeFormValues>({
    defaultValues: { code: "", items: [] },
  });

  const itemWiseTax = useItemWiseTaxEnabled();

  const itemsForInvoice = form.watch("items").map((item) => {
    const defaultRate = isPurchase
      ? Number(item.purchase_price)
      : Number(item.sales_price);

    let rate = defaultRate;
    // the item's with / without tax flag for the price the rate comes from
    let priceWithTaxFlag = isPurchase
      ? "purchase_price_with_tax"
      : "sales_price_with_tax";

    if (
      item?.partyWiseItemRate?.changed &&
      item?.partyWiseItemRate?.secondary_unit
    ) {
      rate = Number(item.partyWiseItemRate?.rate);
    } else if (
      Number(item.wholesale_quantity) &&
      item?.count >= Number(item.wholesale_quantity)
    ) {
      rate = Number(item.wholesale_price);
      priceWithTaxFlag = "wholesale_price_with_tax";
    } else if (item?.partyWiseItemRate?.changed) {
      rate = Number(item.partyWiseItemRate?.rate);
    }

    return {
      idx: "",
      name: {
        idx: item.idx,
        name: item.name,
        sales_price: item.sales_price,
        purchase_price: item.purchase_price,
        primary_unit_title: item.primary_unit_title,
        secondary_unit_title: item.secondary_unit_title,
        conversion_rate: item.conversion_rate,
        wholesale_price: item.wholesale_price,
        wholesale_quantity: item.wholesale_quantity,
        secondary_unit_sales_price: item.secondary_unit_sales_price,
        low_stock: item.low_stock,
        net_quantity: item.net_quantity,
        item_type: item.item_type,
        tax_rate: item.tax_rate,
        sales_price_with_tax: item.sales_price_with_tax,
        purchase_price_with_tax: item.purchase_price_with_tax,
        wholesale_price_with_tax: item.wholesale_price_with_tax,
        secondary_sales_price_with_tax: item.secondary_sales_price_with_tax,
      },
      quantity: item.count,
      discountPercent: "",
      discountAmount: "",
      // with item-wise tax off, the item's tax rate is not billed and its
      // price is taken as it stands
      taxPercent: itemWiseTax ? toItemTaxPercent(item.tax_rate) : NO_ITEM_TAX,
      // the name tells the item's tax rate apart from another rate at the
      // same percent
      taxCode: itemWiseTax ? (item.tax_code ?? "") : "",
      rateType: itemWiseTax
        ? getItemPriceRateType(item, priceWithTaxFlag)
        : BILLING_RATE_TYPE.without,
      taxAmount: "",
      amount: "",
      secondaryUnit: item?.partyWiseItemRate?.secondary_unit || false,
      fromBarcodeScan: true,
      partyWiseItemRate: item?.partyWiseItemRate || null,
      rate: rate,
    };
  });

  const itemsForQuickPos = form
    .watch("items")
    .map((item) => createQuickPosBillingItem(item, item.count, itemWiseTax));

  const { fields, append, remove, update } = useFieldArray({
    name: "items",
    control: form.control,
  });

  const getPartyWiseItemRate = async (idx: string) => {
    const params = { party: partyIdx, transaction_type: type };

    try {
      const response = await authAxios.get(
        `/inventory-items/${idx}/party-wise-item-rate/`,
        {
          params,
        },
      );
      const partyWiseItemRateRes = response?.data;

      return partyWiseItemRateRes;
    } catch (error) {}
  };

  async function onSubmit(values) {
    setIsSearchingItem(true);

    try {
      const data = await getInventoryItemSearch({ code: values.code });
      const scannedItem = data.results?.[0];

      if (!scannedItem) {
        toast({
          title: t("itemNotFound"),
          description: t("enteredCodeDoesntMatchAnyItemsCode"),
          intent: "destructiveOutline",
        });
        return;
      }

      const existingItemIndex = fields.findIndex(
        (item) => item.idx === scannedItem.idx,
      );

      // Item already exists, increment count
      if (existingItemIndex !== -1) {
        const existingItem = fields[existingItemIndex];
        update(existingItemIndex, {
          ...existingItem,
          count: roundOffQuantity((existingItem.count || 1) + 1),
        });
        return;
      }

      // New item - determine the appropriate price
      let modifiedScannedItem = { ...scannedItem };

      if (!disablePartyWiseItemRate) {
        const partyWiseItemRate = await getPartyWiseItemRate(scannedItem.idx);
        if (partyWiseItemRate) {
          modifiedScannedItem = {
            ...scannedItem,
            partyWiseItemRate: partyWiseItemRate,
          };
        }
      }

      append({ ...modifiedScannedItem, count: 1 });
    } catch (error) {
      toast({
        title: t("itemNotFound"),
        description: t("enteredCodeDoesntMatchAnyItemsCode"),
        intent: "destructiveOutline",
      });
    } finally {
      form.resetField("code");
      setIsSearchingItem(false);
    }
  }

  function handleSave() {
    if (isQuickPos) {
      const existingItems = invoiceForm.getValues("billingItems") || [];
      const updatedItems = [...existingItems];
      const newItemsToAppend: typeof itemsForQuickPos = [];

      itemsForQuickPos.forEach((newItem) => {
        const existingIndex = updatedItems.findIndex(
          (item) => item.idx === newItem.idx,
        );

        if (existingIndex !== -1) {
          // Item exists, increase quantity - only update this specific item
          updatedItems[existingIndex] = withQuickPosItemTotals(
            updatedItems[existingIndex],
            roundOffQuantity(
              (updatedItems[existingIndex].quantity || 0) + newItem.quantity,
            ),
            itemWiseTax,
          );
        } else {
          // New item, collect for appending
          newItemsToAppend.push(newItem);
        }
      });

      // Only update if quantities changed for existing items
      if (updatedItems.some((item, i) => item !== existingItems[i])) {
        invoiceForm.setValue("billingItems", updatedItems);
      } else if (newItemsToAppend.length > 0) {
        // Append only new items to avoid re-rendering existing ones
        invoiceForm.setValue("billingItems", [
          ...existingItems,
          ...newItemsToAppend,
        ]);
      }
    } else {
      if (itemsForInvoice.length > 0) {
        const existingItems = invoiceForm.getValues("invoiceItems") || [];

        // Find indices of empty rows (where name is empty/falsy)
        const emptyRowIndices = existingItems
          .map((item, index) =>
            !item.name || (typeof item.name === "object" && !item.name.idx)
              ? index
              : -1,
          )
          .filter((index) => index !== -1);

        // Remove empty rows in reverse order to maintain correct indices
        if (removeInvoiceItem && emptyRowIndices.length > 0) {
          // Sort in descending order to remove from end first
          emptyRowIndices
            .sort((a, b) => b - a)
            .forEach((index) => {
              removeInvoiceItem(index);
            });
        }

        // Append new items without focusing them
        if (appendInvoiceItem) {
          itemsForInvoice.forEach((item) => {
            appendInvoiceItem(item, { shouldFocus: false });
          });
        }
      }
    }

    setIsOpenDialog(false);
  }

  useHotKeys("ctrl+s, meta+s", handleSave, {
    preventDefault: true,
    enableOnFormTags: ["input", "textarea", "select"],
  });

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.stopPropagation();
          form.handleSubmit(onSubmit)(e);
        }}
      >
        <div className="min-h-96 space-y-4">
          <FormField
            control={form.control}
            name="code"
            render={({ field }) => (
              <FormItem>
                <div className="flex gap-2 items-center">
                  <FormControl>
                    <Input
                      intent="transparent"
                      placeholder="enterOrScanCode"
                      autoComplete="off"
                      {...field}
                      onChange={(e) => {
                        // Prevent leading spaces, only allow space after something is typed
                        const value = e.target.value.replace(/^\s+/, "");
                        field.onChange(value);
                      }}
                    />
                  </FormControl>
                  <IconButton
                    disabled={!form.watch("code") || isSearchingItem}
                    className="h-11 w-11 relative"
                    type="submit"
                    intent="primary"
                  >
                    {isSearchingItem ? (
                      <span className="animate-spin absolute inset-0 m-auto w-fit h-fit">
                        <svg
                          aria-hidden
                          focusable={false}
                          xmlns="http://www.w3.org/2000/svg"
                          width="19"
                          height="19"
                          fill="none"
                          viewBox="0 0 19 19"
                        >
                          <path
                            fill="#65636D"
                            fillRule="evenodd"
                            d="M8.698.96a1.25 1.25 0 01-.83 1.561 6.75 6.75 0 108.457 8.335 1.25 1.25 0 012.4.696 9.249 9.249 0 01-17.783-.056A9.25 9.25 0 017.137.13a1.25 1.25 0 011.561.83z"
                            clipRule="evenodd"
                          ></path>
                        </svg>
                      </span>
                    ) : (
                      <CheckIcon />
                    )}
                  </IconButton>
                </div>
                <FormMessage />
              </FormItem>
            )}
          />
          {fields.length > 0 && (
            <div className="py-2 space-y-3">
              <BodySm className="font-semibold text-default">
                {t("addedItems")} ({fields.length})
              </BodySm>
              <ul className="max-h-[50vh] overflow-y-auto scrollbar-thin pr-1">
                {fields.map((field, index) => (
                  <BarcodeItemCard
                    key={field?.idx}
                    field={field}
                    index={index}
                    remove={remove}
                    update={update}
                    decimalPlace={inventorySettings?.decimalPlaces ?? 2}
                  />
                ))}
              </ul>
            </div>
          )}
        </div>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <Button
            onClick={() => {
              handleSave();
            }}
            disabled={fields.length === 0}
            intent="primary"
          >
            <>
              {t("save")}{" "}
              <span className="text-14 font-normal opacity-70">(Ctrl + S)</span>
            </>
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const BarcodeItemCard = ({ field, remove, index, update, decimalPlace }) => {
  const handleCountChange = (newCount: number | ((prev: number) => number)) => {
    const updatedCount =
      typeof newCount === "function" ? newCount(field.count || 1) : newCount;
    update(index, { ...field, count: updatedCount });
  };

  return (
    <li className="flex justify-between py-3 border-t border-soft">
      <div className="space-y-1">
        <Tooltip>
          <TooltipTrigger>
            <BodySm className="text-default font-medium truncate max-w-64">
              {field.name}
            </BodySm>
          </TooltipTrigger>
          <TooltipContent className="max-w-64" title={field.name} />
        </Tooltip>
        <BodySm className="font-normal">{field.code}</BodySm>
      </div>
      <div className="flex gap-1.5">
        <IncreaseOrDecreaseNumberInput
          count={field.count || 1}
          setCount={handleCountChange}
          disabled={false}
          enableDecimal
          decimalPlace={decimalPlace}
        />
        <IconButton intent="ghost" onClick={() => remove(index)}>
          <RedCrossIcon />
        </IconButton>
      </div>
    </li>
  );
};
export default ScanBarcodeDialog;
