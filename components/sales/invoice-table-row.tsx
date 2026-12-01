import { FormField, FormItem } from "@/components/ui/form";
import { ItemsComboBox as ItemsComboBoxBase } from "@/components/items-combo-box";
import { TableRow } from "@/components/ui/table";
import {
  InfoIconBlueFilled,
  InfoIconOrangeFilled,
  TrashFillIcon,
} from "@/components/icons";
import {
  Select,
  SelectContent as SelectContentBase,
  SelectItemWithItemText,
  SelectItemWithTruncatedText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import {
  clampDecimalInput,
  cn,
  findTaxRate,
  findTaxRateOptionValue,
  parseTaxRateOptionValue,
  transformTaxOptions,
} from "@/utils";
import { IconButton } from "@/components/ui/icon-button";
import React, { useEffect, useRef, useState } from "react";
import { useUserStore } from "@/stores/user";
import { AddNewItemDialog } from "./add-new-item-dialog";
import { RateBreakdownHoverCard } from "./rate-breakdown-hover-card";
import {
  getBillingItemPriceBreakdown,
  PriceBreakdownHoverCard,
} from "./price-breakdown-hover-card";
import { currencies, CurrencyPositionEnum } from "@/config/region";
import { useTranslation } from "@/lib/next-i18next";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useDecimalSeparator } from "@/hooks/use-decimal-separator";
import { useUserCountry } from "@/hooks/use-user-country";
import { usePartyWiseItemRate } from "@/query-mutations/inventory";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { authAxios } from "@/lib/axios";
import { useIsSalesPriceEditingDisabled } from "@/hooks/use-staff-permission-check";
import {
  BILLING_RATE_TYPE,
  BILLING_RATE_TYPE_OPTIONS,
  buildUnits,
  createEmptyBillingItem,
  getBillingItemDiscountBase,
  getBillingItemTotals,
  getDeletedTransactionItems,
  getItemPriceRateType,
  getRateFromBillingItemAmount,
  NO_ITEM_TAX,
  readItemTaxation,
  toItemTaxPercent,
} from "./invoice-form-utils";

type UnitOption = { title: string; value: number };

interface PartyWiseItemRate {
  rate?: number | string;
  changed?: boolean;
  secondary_unit?: boolean;
}

interface InvoiceInputCellProps {
  [key: string]: any;
}

interface InvoiceTableRowProps {
  [key: string]: any;
}

const ItemsComboBox: React.ComponentType<any> = ItemsComboBoxBase as any;
const SelectContent: React.ComponentType<any> = SelectContentBase as any;

const InvoiceTableRow = ({
  settings,
  // whether the tax column is shown, which with item-wise tax off it is while
  // a row saved with item tax is on the transaction being edited
  showTaxColumn,
  // whether this row can be taxed: any row with item-wise tax on, otherwise
  // only a row still holding the item it was saved with tax for
  canCarryItemTax,
  itemField,
  taxRate,
  form,
  editMode,
  index,
  clearAdditionalDetails,
  totalFields,
  update,
  append,
  remove,
  transactionItem,
  transactionItems,
  stockAddBackByItem,
  type,
  setIsTotalDiscountFocused,
  deletedItems,
  setDeletedItems,
}: InvoiceTableRowProps) => {
  const [showItemDialog, setShowItemDialog] = useState(false);
  const [itemName, setItemName] = useState("");
  const [units, setUnits] = useState<UnitOption[]>([]);
  const [currentUnitValue, setCurrentUnitValue] = useState(0);
  const [isAmountFocused, setIsAmountFocused] = useState(false);
  const [isDiscountAmountFocused, setIsDiscountAmountFocused] = useState(
    editMode ? true : false,
  );
  const [wholeSale, setWholeSale] = useState({
    wholesalePrice: transactionItem?.wholesale_price || 0,
    wholesaleQuantity: transactionItem?.wholesale_quantity || 0,
  });
  const [secondaryUnitSalesPrice, setSecondaryUnitSalesPrice] = useState(
    transactionItem?.secondary_unit_sales_price || 0,
  );

  const [isInitialMount, setIsInitialMount] = useState(true);

  const [isUnitSelected, setIsUnitSelected] = useState(false);
  const [partyWiseItemRate, setPartyWiseItemRate] =
    useState<PartyWiseItemRate | null>(null);

  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );

  const partyIdx = form.getValues("party")?.idx;

  const inputRef = useRef<HTMLInputElement>(null);
  const barcodeInitializedRef = useRef(false);
  const programmaticUnitChangeRef = useRef(false);
  const userOverriddenUnitRef = useRef(false);

  // purchase-side documents bill at the item's purchase price, with no
  // wholesale pricing
  const isPurchase =
    type === "purchase" ||
    type === "purchase-return" ||
    type === "purchase-order";

  // a sales invoice bills at the item's price for staff barred from editing
  // it; the amount cell is locked too, since a typed amount rewrites the rate
  const isSalesPriceEditingDisabled = useIsSalesPriceEditingDisabled();
  const isRateLocked = type === "sale" && isSalesPriceEditingDisabled;

  const invoiceItems = form.watch("invoiceItems");

  const quantity = invoiceItems[index]?.quantity;

  const getConversionRate = invoiceItems[index]?.name?.conversion_rate ?? null;

  const SaleOrPurchasePrice =
    partyWiseItemRate && !partyWiseItemRate?.secondary_unit
      ? partyWiseItemRate?.rate
      : isPurchase
        ? invoiceItems[index]?.name?.purchase_price
        : invoiceItems[index]?.name?.sales_price;

  const transactionSaleOrPurchasePrice = isPurchase
    ? transactionItem?.purchase_price
    : transactionItem?.sales_price;

  const rate = invoiceItems[index]?.rate;

  const discountPercent = invoiceItems[index]?.discountPercent;

  const getDiscountAmount = Number(invoiceItems[index]?.discountAmount);

  const isSecondaryUnitEnabled = invoiceItems[index]?.secondaryUnit;

  const selectedItem = invoiceItems[index]?.name;
  const stockKnown = selectedItem?.net_quantity != null;
  const availableStock =
    Number(selectedItem?.net_quantity ?? 0) +
    Number(stockAddBackByItem?.[selectedItem?.idx] ?? 0);
  const getEffectivePrimaryQuantity = (billingItem: any) => {
    const conversionRate = Number(billingItem?.name?.conversion_rate);
    return billingItem?.secondaryUnit && conversionRate
      ? Number(billingItem?.quantity) / conversionRate
      : Number(billingItem?.quantity);
  };
  const cumulativeQuantity = selectedItem?.idx
    ? invoiceItems
        .slice(0, index + 1)
        .filter((item) => item?.name?.idx === selectedItem?.idx)
        .reduce(
          (sum, item) =>
            sum +
            (Number(item?.quantity) > 0
              ? getEffectivePrimaryQuantity(item)
              : 0),
          0,
        )
    : 0;
  const hasInsufficientStock =
    type === "sale" &&
    !!inventorySettings?.preventOutOfStockSale &&
    selectedItem?.item_type === "product" &&
    !!selectedItem?.idx &&
    stockKnown &&
    Number(quantity) > 0 &&
    cumulativeQuantity > availableStock;

  const taxPercent = invoiceItems[index]?.taxPercent;
  // any picked item, product or service, can be taxed; an empty row cannot
  const isTaxableItem = !!selectedItem?.idx;
  const hasItemTax =
    !!canCarryItemTax && isTaxableItem && taxPercent !== NO_ITEM_TAX;
  // the tax the row is worked out with: none for a row that cannot carry item
  // tax, so the amount matches what is saved
  const billedTaxPercent = hasItemTax ? taxPercent : NO_ITEM_TAX;
  // an untaxed row has no pricing mode to speak of, so it keeps the default
  const rateType = hasItemTax
    ? (invoiceItems[index]?.rateType ?? BILLING_RATE_TYPE.without)
    : BILLING_RATE_TYPE.without;
  // the pricing mode a price taken from the item bills in; a row opened from
  // a saved transaction whose item came without its price tax flags cannot
  // tell, so it keeps the mode it is billed in rather than dropping to
  // without tax
  const getRowItemPriceRateType = (withTaxFlag: string) =>
    selectedItem?.tax_rate === undefined
      ? (invoiceItems[index]?.rateType ?? BILLING_RATE_TYPE.without)
      : getItemPriceRateType(selectedItem, withTaxFlag);
  // the row's tax is its rate and the name of the tax rate it was picked as,
  // as rates can repeat ("VAT 100%" and "GST 100%") while names are unique
  const taxCode = invoiceItems[index]?.taxCode;
  const listedTaxRate =
    taxPercent === NO_ITEM_TAX
      ? undefined
      : findTaxRate(taxRate, taxPercent, taxCode);
  // a rate taken out of the tax settings (or renamed) since the row was
  // billed is still offered, under the name it was saved with, so the row
  // keeps showing it
  const rowTaxRates =
    taxPercent !== NO_ITEM_TAX && taxCode && !listedTaxRate
      ? [...(taxRate ?? []), { [taxPercent]: taxCode }]
      : taxRate;
  const taxOptionValue =
    taxPercent === NO_ITEM_TAX
      ? NO_ITEM_TAX
      : (findTaxRateOptionValue(rowTaxRates, taxPercent, taxCode) ??
        String(taxPercent));
  const taxLabel = listedTaxRate?.name || taxCode || `${taxPercent}%`;
  // a rate that carries its tax is broken down into the base rate it holds
  const showRateBreakdown =
    hasItemTax && rateType === BILLING_RATE_TYPE.with && Number(rate) > 0;
  const unitTitle = isSecondaryUnitEnabled
    ? selectedItem?.secondary_unit_title
    : selectedItem?.primary_unit_title;
  // a taxed row's amount is broken down into its discount and tax
  const showPriceBreakdown =
    hasItemTax && Number(invoiceItems[index]?.amount) > 0;
  // what the row's discount percent is taken of: rate × quantity, before tax
  // when the rate carries it, like the mobile app
  const getDiscountBase = (
    rowRate = invoiceItems[index]?.rate,
    rowQuantity = invoiceItems[index]?.quantity,
  ) =>
    getBillingItemDiscountBase({
      rate: rowRate,
      quantity: rowQuantity,
      taxPercent: billedTaxPercent,
      rateType,
    });

  const { setValue } = form;

  useEffect(() => {
    if (!isTaxableItem && taxPercent !== NO_ITEM_TAX) {
      setValue(`invoiceItems.${index}.taxPercent`, NO_ITEM_TAX);
    }
  }, [isTaxableItem, taxPercent, setValue, index]);

  const disablePartyWiseItemRate =
    !inventorySettings?.partyWiseItemRate ||
    partyIdx === "cash" ||
    partyIdx === undefined;

  useEffect(() => {
    if (!isAmountFocused && quantity) {
      const discountBase = getBillingItemDiscountBase({
        rate,
        quantity,
        taxPercent: billedTaxPercent,
        rateType,
      });

      const discountAmount = isDiscountAmountFocused
        ? getDiscountAmount
        : (discountBase * Number(discountPercent)) / 100;

      if (!isDiscountAmountFocused) {
        const calculatedDiscountAmount =
          (Number(discountPercent) / 100) * discountBase;
        setValue(
          `invoiceItems.${index}.discountAmount`,
          Number(calculatedDiscountAmount.toFixed(2)) || "",
        );
      }

      const { taxAmount, amount } = getBillingItemTotals({
        rate,
        quantity,
        discountAmount,
        taxPercent: billedTaxPercent,
        rateType,
      });

      setValue(
        `invoiceItems.${index}.taxAmount`,
        Number(taxAmount.toFixed(2)) || "",
      );
      setValue(`invoiceItems.${index}.amount`, Number(amount.toFixed(2)));
    }
  }, [
    quantity,
    rate,
    discountPercent,
    getDiscountAmount,
    billedTaxPercent,
    rateType,
    setValue,
    index,
    isDiscountAmountFocused,
    isAmountFocused,
  ]);

  useEffect(() => {
    if (editMode && isInitialMount) {
      const units = buildUnits(itemField?.name);

      if (transactionItem && inventorySettings?.partyWiseItemRate) {
        let editPartyWiseItem = {
          rate: itemField?.rate,
          changed: false,
          secondary_unit: itemField?.secondaryUnit,
        };
        setPartyWiseItemRate(editPartyWiseItem);
      }
      setUnits(units);
      if (isSecondaryUnitEnabled) {
        setCurrentUnitValue(itemField?.name?.conversion_rate);
      }
      setIsInitialMount(false);
    }
  }, [
    editMode,
    itemField,
    isSecondaryUnitEnabled,
    isInitialMount,
    transactionSaleOrPurchasePrice,
    transactionItem,
    inventorySettings?.partyWiseItemRate,
  ]);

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

      setPartyWiseItemRate(partyWiseItemRateRes);
    } catch (error) {}
  };

  const wholeSaleApplied = !!(
    Number(quantity) >= wholeSale?.wholesaleQuantity &&
    wholeSale?.wholesaleQuantity &&
    !isSecondaryUnitEnabled
  );

  useEffect(() => {
    if (
      inventorySettings?.partyWiseItemRate &&
      partyWiseItemRate &&
      !wholeSaleApplied &&
      !userOverriddenUnitRef.current
    ) {
      programmaticUnitChangeRef.current = !!(
        partyWiseItemRate?.changed && partyWiseItemRate?.secondary_unit
      );
      if (partyWiseItemRate?.secondary_unit) {
        setCurrentUnitValue(getConversionRate);
        setValue(`invoiceItems.${index}.secondaryUnit`, true);
      } else {
        setCurrentUnitValue(0);
        setValue(`invoiceItems.${index}.secondaryUnit`, false);
      }
      setValue(`invoiceItems.${index}.rate`, Number(partyWiseItemRate?.rate));
    }
  }, [
    partyWiseItemRate,
    setValue,
    inventorySettings?.partyWiseItemRate,
    getConversionRate,
    wholeSaleApplied,
  ]);

  useEffect(() => {
    // Only run once when item is from barcode scan and hasn't been initialized
    if (itemField?.fromBarcodeScan && !barcodeInitializedRef.current) {
      barcodeInitializedRef.current = true;
      // Reset user override flag for barcode scanned items
      userOverriddenUnitRef.current = false;

      if (
        itemField?.partyWiseItemRate &&
        inventorySettings?.partyWiseItemRate
      ) {
        setPartyWiseItemRate(itemField?.partyWiseItemRate);
      }

      if (
        Number(itemField?.name?.wholesale_price) &&
        Number(itemField?.name?.wholesale_quantity) &&
        !isPurchase
      ) {
        setWholeSale({
          wholesalePrice: Number(itemField?.name?.wholesale_price),
          wholesaleQuantity: Number(itemField?.name?.wholesale_quantity),
        });
      }
      if (Number(itemField?.name?.secondary_unit_sales_price)) {
        setSecondaryUnitSalesPrice(
          Number(itemField?.name?.secondary_unit_sales_price),
        );
      }

      setUnits(buildUnits(itemField?.name));

      setCurrentUnitValue(0);

      const missingObjects = getDeletedTransactionItems(
        invoiceItems,
        transactionItems,
      );
      if (missingObjects?.length) {
        setDeletedItems(missingObjects);
      }
    }
  }, [itemField?.fromBarcodeScan]);

  return (
    <>
      {/* group/row lets the rate and amount breakdown icons appear while
          any part of the row is hovered or being edited */}
      <TableRow className="group/row border-none">
        <td className="relative p-0 h-12 border-border border border-l-0 w-4">
          <div className="flex items-center justify-center">{index + 1}</div>
        </td>
        <FormField
          control={form.control}
          name={`invoiceItems.${index}.name`}
          render={({ field: { value, onChange, ...rest } }) => (
            <td className="relative p-0 h-12 border-border border border-l-0">
              <FormItem className="h-full">
                <ItemsComboBox
                  isInvoiceInput={true}
                  isPurchase={isPurchase}
                  // autoFocus={
                  //   transactionSettings.setCashSaleByDefault && !editMode
                  // }
                  className={cn("relative xl:min-w-[14rem] 2xl:min-w-[16rem]")}
                  onChange={async (data) => {
                    onChange(data);
                    setIsTotalDiscountFocused(false);
                    setIsDiscountAmountFocused(false);
                    if (data?.idx === null) {
                      setShowItemDialog(true);
                      setItemName(data?.name);
                    } else if (data?.idx) {
                      // Reset user override flag when a new item is selected
                      userOverriddenUnitRef.current = false;
                      form.setValue(`invoiceItems.${index}.idx`, "");
                      form.setValue(`invoiceItems.${index}.name`, data);
                      form.setValue(`invoiceItems.${index}.quantity`, 1);
                      // Base rate first; the party-wise effect overrides it
                      // unless wholesale applies at the initial quantity.
                      const initialWholesaleApplied =
                        !isPurchase &&
                        Number(data?.wholesale_price) > 0 &&
                        Number(data?.wholesale_quantity) > 0 &&
                        Number(data?.wholesale_quantity) <= 1;
                      form.setValue(
                        `invoiceItems.${index}.rate`,
                        initialWholesaleApplied
                          ? Number(data?.wholesale_price)
                          : isPurchase
                            ? Number(data?.purchase_price)
                            : Number(data?.sales_price),
                      );
                      if (!disablePartyWiseItemRate) {
                        await getPartyWiseItemRate(data?.idx);
                      }
                      form.setValue(
                        `invoiceItems.${index}.secondaryUnit`,
                        false,
                      );

                      // with item-wise tax off, the item's tax rate is not
                      // billed and its price is taken as it stands
                      form.setValue(
                        `invoiceItems.${index}.taxPercent`,
                        settings?.itemWiseTax
                          ? toItemTaxPercent(data?.tax_rate)
                          : NO_ITEM_TAX,
                      );
                      // the name tells the item's tax rate apart from another
                      // rate at the same percent
                      form.setValue(
                        `invoiceItems.${index}.taxCode`,
                        settings?.itemWiseTax ? (data?.tax_code ?? "") : "",
                      );
                      // the rate bills the way the item saved its price, so a
                      // price that includes its tax is not taxed again
                      form.setValue(
                        `invoiceItems.${index}.rateType`,
                        settings?.itemWiseTax
                          ? getItemPriceRateType(
                              data,
                              initialWholesaleApplied
                                ? "wholesale_price_with_tax"
                                : isPurchase
                                  ? "purchase_price_with_tax"
                                  : "sales_price_with_tax",
                            )
                          : BILLING_RATE_TYPE.without,
                      );

                      if (
                        Number(data.wholesale_price) &&
                        Number(data.wholesale_quantity) &&
                        !isPurchase
                      ) {
                        setWholeSale({
                          wholesalePrice: Number(data.wholesale_price),
                          wholesaleQuantity: Number(data.wholesale_quantity),
                        });
                      }
                      if (Number(data.secondary_unit_sales_price)) {
                        setSecondaryUnitSalesPrice(
                          Number(data.secondary_unit_sales_price),
                        );
                      }
                      setUnits(buildUnits(data));
                      setCurrentUnitValue(0);
                      if (index === totalFields - 1) {
                        append(createEmptyBillingItem(), {
                          shouldFocus: false,
                        });
                      }
                      const missingObjects = getDeletedTransactionItems(
                        invoiceItems,
                        transactionItems,
                      );
                      if (missingObjects?.length) {
                        setDeletedItems(missingObjects);
                      }
                    }
                  }}
                  addNewRow={() => {
                    if (index === totalFields - 1) {
                      append(createEmptyBillingItem(), { shouldFocus: false });
                    }
                  }}
                  value={value}
                  {...rest}
                />
              </FormItem>
            </td>
          )}
        />
        <FormField
          control={form.control}
          name={`invoiceItems.${index}.quantity`}
          render={({ field }) => {
            return (
              <InvoiceInputCell
                value={field.value}
                units={units}
                ref={inputRef}
                decimalPlace={inventorySettings?.decimalPlaces ?? 2}
                partyWiseItemRate={partyWiseItemRate}
                currentUnitValue={currentUnitValue}
                programmaticUnitChangeRef={programmaticUnitChangeRef}
                showInsufficientStock={hasInsufficientStock}
                onUnitChange={(conversionRate) => {
                  setIsTotalDiscountFocused(false);
                  setIsDiscountAmountFocused(false);
                  const SaleOrPurchasePriceForUnit = isPurchase
                    ? invoiceItems[index]?.name?.purchase_price
                    : invoiceItems[index]?.name?.sales_price;

                  const isWholesaleQuantity = !!(
                    Number(quantity) >= wholeSale.wholesaleQuantity &&
                    wholeSale.wholesaleQuantity
                  );
                  const wholesalePriceOrSalePrice = isWholesaleQuantity
                    ? wholeSale.wholesalePrice
                    : SaleOrPurchasePriceForUnit;

                  const isSecondaryUnitSalesPrice = !!(
                    secondaryUnitSalesPrice &&
                    conversionRate &&
                    !isPurchase
                  );
                  const isTransactionPrice =
                    !conversionRate && editMode && transactionItem;

                  const salesPrice = isSecondaryUnitSalesPrice
                    ? secondaryUnitSalesPrice
                    : conversionRate
                      ? Number(
                          (
                            Number(SaleOrPurchasePriceForUnit) / conversionRate
                          ).toFixed(2),
                        )
                      : Number(
                          isTransactionPrice
                            ? transactionSaleOrPurchasePrice
                            : wholesalePriceOrSalePrice,
                        );

                  form.setValue(`invoiceItems.${index}.rate`, salesPrice);

                  // the price saved on the transaction goes back to the mode
                  // it was billed in, a price taken from the item bills the
                  // way the item saved it
                  form.setValue(
                    `invoiceItems.${index}.rateType`,
                    isTransactionPrice
                      ? readItemTaxation(transactionItem).rateType
                      : getRowItemPriceRateType(
                          isSecondaryUnitSalesPrice
                            ? "secondary_sales_price_with_tax"
                            : !conversionRate && isWholesaleQuantity
                              ? "wholesale_price_with_tax"
                              : isPurchase
                                ? "purchase_price_with_tax"
                                : "sales_price_with_tax",
                        ),
                  );

                  form.setValue(
                    `invoiceItems.${index}.secondaryUnit`,
                    conversionRate ? true : false,
                  );
                  setCurrentUnitValue(conversionRate);

                  // Mark that user has manually overridden the unit selection
                  userOverriddenUnitRef.current = true;

                  setIsUnitSelected(true);
                }}
                name="quantity"
                onChange={(value) => {
                  field.onChange(value);
                  setIsTotalDiscountFocused(false);
                  setIsDiscountAmountFocused(false);

                  if (
                    Number(value) >= wholeSale.wholesaleQuantity &&
                    wholeSale.wholesaleQuantity &&
                    !isSecondaryUnitEnabled
                  ) {
                    form.setValue(
                      `invoiceItems.${index}.rate`,
                      wholeSale.wholesalePrice,
                    );
                    form.setValue(
                      `invoiceItems.${index}.rateType`,
                      getRowItemPriceRateType("wholesale_price_with_tax"),
                    );
                  } else if (
                    wholeSale.wholesaleQuantity &&
                    !isSecondaryUnitEnabled
                  ) {
                    form.setValue(
                      `invoiceItems.${index}.rate`,
                      Number(SaleOrPurchasePrice),
                    );
                    form.setValue(
                      `invoiceItems.${index}.rateType`,
                      getRowItemPriceRateType(
                        isPurchase
                          ? "purchase_price_with_tax"
                          : "sales_price_with_tax",
                      ),
                    );
                    setIsUnitSelected(false);
                  }
                  if (!value) {
                    setValue(`invoiceItems.${index}.amount`, "");
                    setValue("totalAmount", "");
                  }
                }}
              />
            );
          }}
        />
        <FormField
          control={form.control}
          name={`invoiceItems.${index}.rate`}
          render={({ field }) => {
            return (
              <InvoiceInputCell
                value={field.value}
                name="rate"
                disabled={isRateLocked}
                showRateType={hasItemTax}
                rateType={rateType}
                rateBreakdown={
                  showRateBreakdown
                    ? { quantity, taxPercent, taxLabel, unitTitle }
                    : null
                }
                onRateTypeChange={(selectedRateType) => {
                  if (selectedRateType === rateType) return;
                  const currentRate = Number(invoiceItems[index]?.rate) || 0;
                  // switching the pricing mode keeps the row's tax and amount
                  // where they are: a rate that now carries its tax grows by
                  // it, one that no longer does sheds it
                  if (currentRate) {
                    const taxFactor = 1 + (Number(taxPercent) || 0) / 100;
                    const convertedRate =
                      selectedRateType === BILLING_RATE_TYPE.with
                        ? currentRate * taxFactor
                        : currentRate / taxFactor;
                    // the discount follows its percent so it shrinks or grows
                    // with the rate instead of staying a fixed amount
                    setIsTotalDiscountFocused(false);
                    setIsDiscountAmountFocused(false);
                    setValue(
                      `invoiceItems.${index}.rate`,
                      Number(convertedRate.toFixed(2)),
                    );
                  }
                  setValue(`invoiceItems.${index}.rateType`, selectedRateType);
                }}
                wholeSaleApplied={
                  !!(
                    Number(quantity) >= wholeSale?.wholesaleQuantity &&
                    wholeSale?.wholesaleQuantity &&
                    !isSecondaryUnitEnabled
                  )
                }
                isSecondaryUnitEnabled={isSecondaryUnitEnabled}
                partyWiseItemRate={partyWiseItemRate}
                isUnitSelected={isUnitSelected}
                disablePartyWiseItemRate={disablePartyWiseItemRate}
                onChange={(value) => {
                  setIsTotalDiscountFocused(false);
                  setIsDiscountAmountFocused(false);
                  field.onChange(value);
                  if (!value) {
                    form.setValue("totalAmount", "");
                  }
                }}
              />
            );
          }}
        />
        <td className="relative p-0 h-12 border-border border">
          <div className="flex h-full">
            <FormField
              control={form.control}
              name={`invoiceItems.${index}.discountPercent`}
              render={({ field }) => (
                <DiscountCell
                  value={field.value}
                  name="discountPercent"
                  onChange={(value) => {
                    setIsDiscountAmountFocused(true);
                    setIsTotalDiscountFocused(false);
                    const discountValue = Number(value) < 100 ? value : 100;
                    field.onChange(discountValue);
                    const calculatedDiscountAmount =
                      (Number(discountValue) / 100) * getDiscountBase();
                    setValue(
                      `invoiceItems.${index}.discountAmount`,
                      Number(calculatedDiscountAmount.toFixed(2)) || "",
                    );
                    if (discountValue === 100) {
                      form.setValue("totalAmount", "");
                    }
                  }}
                />
              )}
            />
            <FormField
              control={form.control}
              name={`invoiceItems.${index}.discountAmount`}
              render={({ field }) => (
                <DiscountCell
                  value={field.value}
                  name="discountAmount"
                  onChange={(value) => {
                    setIsDiscountAmountFocused(true);
                    setIsTotalDiscountFocused(false);
                    const discountBase = getDiscountBase();
                    if (discountBase) {
                      const discountPercent = Number(
                        ((Number(value) * 100) / discountBase).toFixed(2),
                      );
                      if (discountPercent >= 100) {
                        form.setValue(
                          `invoiceItems.${index}.discountPercent`,
                          100,
                        );
                        field.onChange(Number(discountBase.toFixed(2)));
                        form.setValue("totalAmount", "");
                      } else {
                        form.setValue(
                          `invoiceItems.${index}.discountPercent`,
                          discountPercent,
                        );
                        field.onChange(value);
                      }
                    }
                  }}
                />
              )}
            />
          </div>
        </td>
        {showTaxColumn && (
          <FormField
            control={form.control}
            name={`invoiceItems.${index}.taxPercent`}
            render={({ field }) => {
              return (
                <InvoiceInputCell
                  value={taxOptionValue}
                  name="tax"
                  disabled={!isTaxableItem || !canCarryItemTax}
                  taxRate={rowTaxRates}
                  taxAmount={invoiceItems[index]?.taxAmount}
                  onValueChange={(selectedValue) => {
                    // an option's value carries the rate's percent and name
                    const { taxPercent: selectedTaxPercent, taxName } =
                      selectedValue === NO_ITEM_TAX
                        ? { taxPercent: NO_ITEM_TAX, taxName: "" }
                        : parseTaxRateOptionValue(selectedValue);
                    field.onChange(selectedTaxPercent);
                    form.setValue(`invoiceItems.${index}.taxCode`, taxName);
                    // moving off "None" reveals the pricing mode dropdown, which
                    // starts on "without tax" however the row was priced before
                    const selectedRateType =
                      selectedTaxPercent === NO_ITEM_TAX ||
                      taxPercent === NO_ITEM_TAX
                        ? BILLING_RATE_TYPE.without
                        : rateType;
                    form.setValue(
                      `invoiceItems.${index}.rateType`,
                      selectedRateType,
                    );
                    // the price before tax stays put, like the mobile app: a
                    // rate that carries its tax is rebuilt on the new percent
                    const currentRate = Number(invoiceItems[index]?.rate) || 0;
                    const currentPercent =
                      taxPercent === NO_ITEM_TAX ? 0 : Number(taxPercent) || 0;
                    const nextPercent =
                      selectedTaxPercent === NO_ITEM_TAX
                        ? 0
                        : Number(selectedTaxPercent) || 0;
                    const baseRate =
                      rateType === BILLING_RATE_TYPE.with
                        ? currentRate / (1 + currentPercent / 100)
                        : currentRate;
                    const updatedRate = Number(
                      (selectedRateType === BILLING_RATE_TYPE.with
                        ? baseRate * (1 + nextPercent / 100)
                        : baseRate
                      ).toFixed(2),
                    );
                    if (currentRate && updatedRate !== currentRate) {
                      // the discount follows its percent onto the new rate
                      setIsTotalDiscountFocused(false);
                      setIsDiscountAmountFocused(false);
                      form.setValue(`invoiceItems.${index}.rate`, updatedRate);
                    }
                    const { taxAmount, amount } = getBillingItemTotals({
                      rate: currentRate
                        ? updatedRate
                        : invoiceItems[index]?.rate,
                      quantity: invoiceItems[index]?.quantity,
                      discountAmount: invoiceItems[index]?.discountAmount,
                      taxPercent: selectedTaxPercent,
                      rateType: selectedRateType,
                    });
                    form.setValue(
                      `invoiceItems.${index}.taxAmount`,
                      Number(taxAmount.toFixed(2)) || "",
                    );
                    if (invoiceItems[index]?.quantity) {
                      form.setValue(
                        `invoiceItems.${index}.amount`,
                        Number(amount.toFixed(2)),
                      );
                    }
                  }}
                />
              );
            }}
          />
        )}
        <FormField
          control={form.control}
          name={`invoiceItems.${index}.amount`}
          render={({ field }) => {
            const handleAmountChange = (value) => {
              setIsTotalDiscountFocused(false);
              setIsDiscountAmountFocused(false);
              field.onChange(value);
              const itemQuantity = Number(invoiceItems[index]?.quantity);
              const itemDiscountPercent = Number(
                invoiceItems[index]?.discountPercent,
              );
              let updatedRate = Number(invoiceItems[index]?.rate);
              let updatedDiscountAmount =
                Number(invoiceItems[index]?.discountAmount) || 0;

              if (itemQuantity) {
                updatedRate = Number(
                  getRateFromBillingItemAmount({
                    amount: value,
                    quantity: itemQuantity,
                    discountPercent: itemDiscountPercent,
                    taxPercent: billedTaxPercent,
                    rateType,
                  }).toFixed(2),
                );
                form.setValue(`invoiceItems.${index}.rate`, updatedRate);

                if (itemDiscountPercent) {
                  updatedDiscountAmount = Number(
                    (
                      getDiscountBase(updatedRate, itemQuantity) *
                      (itemDiscountPercent / 100)
                    ).toFixed(2),
                  );
                  form.setValue(
                    `invoiceItems.${index}.discountAmount`,
                    updatedDiscountAmount,
                  );
                }
              }

              // the typed amount is what the row is worth, so the tax it
              // carries moves with the rate it implies
              const { taxAmount } = getBillingItemTotals({
                rate: updatedRate,
                quantity: itemQuantity,
                discountAmount: updatedDiscountAmount,
                taxPercent: billedTaxPercent,
                rateType,
              });
              form.setValue(
                `invoiceItems.${index}.taxAmount`,
                Number(taxAmount.toFixed(2)) || "",
              );
              if (!value) {
                form.setValue("totalAmount", "");
              }
            };

            return (
              <InvoiceInputCell
                value={field.value}
                name="amount"
                disabled={
                  isRateLocked ||
                  Number(invoiceItems[index]?.discountPercent) === 100
                }
                className="border-r-0 pr-[1px]"
                lastCell={true}
                priceBreakdown={
                  showPriceBreakdown
                    ? getBillingItemPriceBreakdown({
                        rate,
                        quantity,
                        discountAmount: invoiceItems[index]?.discountAmount,
                        taxPercent,
                        rateType,
                        taxAmount: invoiceItems[index]?.taxAmount,
                        amount: invoiceItems[index]?.amount,
                      })
                    : null
                }
                onFocus={() => {
                  setIsAmountFocused(true);
                }}
                onBlur={() => {
                  setIsAmountFocused(false);
                }}
                onChange={(value) => {
                  handleAmountChange(value);
                }}
                onDeleteClick={() => {
                  if (itemField.idx) {
                    setDeletedItems((prevData) => [
                      ...prevData,
                      {
                        itemTransaction: itemField.idx,
                        itemIdx: itemField?.name.idx,
                      },
                    ]);
                  }
                  remove(index);
                  setIsTotalDiscountFocused(false);
                  setIsDiscountAmountFocused(false);
                  if (invoiceItems.length == 1 && index == 0) {
                    clearAdditionalDetails();
                  }
                }}
              />
            );
          }}
        />
      </TableRow>
      <AddNewItemDialog
        itemName={itemName}
        settings={settings}
        showItemDialog={showItemDialog}
        setShowItemDialog={(val) => {
          setShowItemDialog(val);
          form.setValue(`invoiceItems.${index}.name`, "");
        }}
        onItemCreate={(data) => {
          setIsTotalDiscountFocused(false);
          setIsDiscountAmountFocused(false);
          form.setValue(`invoiceItems.${index}.idx`, "");
          form.setValue(`invoiceItems.${index}.name`, data);
          form.setValue(`invoiceItems.${index}.quantity`, 1);
          form.setValue(
            `invoiceItems.${index}.rate`,
            isPurchase
              ? Number(data?.purchase_price)
              : Number(data?.sales_price),
          );
          form.setValue(`invoiceItems.${index}.secondaryUnit`, false);
          // an item created with a tax rate bills with it, like one picked
          // from the list does, unless item-wise tax is off
          form.setValue(
            `invoiceItems.${index}.taxPercent`,
            settings?.itemWiseTax
              ? toItemTaxPercent(data?.tax_rate)
              : NO_ITEM_TAX,
          );
          form.setValue(
            `invoiceItems.${index}.taxCode`,
            settings?.itemWiseTax ? (data?.tax_code ?? "") : "",
          );
          form.setValue(
            `invoiceItems.${index}.rateType`,
            settings?.itemWiseTax
              ? getItemPriceRateType(
                  data,
                  isPurchase
                    ? "purchase_price_with_tax"
                    : "sales_price_with_tax",
                )
              : BILLING_RATE_TYPE.without,
          );
          setTimeout(() => {
            inputRef.current?.focus();
          }, 0);

          setUnits(buildUnits(data));
          setCurrentUnitValue(0);
          const missingObjects = getDeletedTransactionItems(
            invoiceItems,
            transactionItems,
          );
          if (missingObjects?.length) {
            setDeletedItems(missingObjects);
          }
        }}
      />
    </>
  );
};

// Currency prefix/suffix shown inside amount cells, based on the user's
// currency-position preference.
function useCurrencyAffix() {
  const { preferences } = useUserStore();
  const { t } = useTranslation();

  const isCurrencyPositionStart =
    preferences.currencyPosition.toLowerCase() === CurrencyPositionEnum.start;
  const translatedCurrencyCode = t(preferences.currency.translation || "npr");

  const startIcon = isCurrencyPositionStart ? translatedCurrencyCode : null;
  const removeTrailingDot = translatedCurrencyCode.includes(".")
    ? translatedCurrencyCode.slice(0, translatedCurrencyCode.length - 1)
    : translatedCurrencyCode;
  const endIcon = isCurrencyPositionStart ? null : removeTrailingDot;

  return { startIcon, endIcon };
}

const InvoiceInputCell = React.forwardRef<
  HTMLInputElement,
  InvoiceInputCellProps
>(
  (
    {
      className,
      name,
      lastCell,
      onDeleteClick,
      units,
      taxRate,
      currentUnitValue,
      onUnitChange,
      programmaticUnitChangeRef,
      decimalPlace = 2,
      discAmount,
      taxAmount,
      onChange,
      showRateType = false,
      rateType = BILLING_RATE_TYPE.with,
      onRateTypeChange,
      rateBreakdown = null,
      priceBreakdown = null,
      partyWiseItemRate = null,
      value,
      isSecondaryUnitEnabled = false,
      isUnitSelected = false,
      wholeSaleApplied = false,
      disablePartyWiseItemRate = true,
      showInsufficientStock = false,
      ...props
    },
    ref,
  ) => {
    const country = useUserCountry();
    const { t } = useTranslation();
    const { inventorySettings } = useBusinessStore(
      useShallow((state) => ({
        inventorySettings: state.settings.inventorySettings,
      })),
    );
    const [showUnitsSelect, setShowUnitSelect] = useState(
      disablePartyWiseItemRate,
    );

    const decimalSeparator = useDecimalSeparator();
    const currencyFormatter = useCurrencyPositionFormatter();
    const { startIcon, endIcon } = useCurrencyAffix();

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      onChange(
        clampDecimalInput(e.target.value, {
          decimalSeparator,
          amountLength: country.amountLength,
          decimalPlace,
        }),
      );
    };

    const hasTaxAmount = Number(taxAmount) > 0;

    // a locked amount fades its value and currency; the breakdown icon and the
    // delete button stay usable, so they keep full strength
    const isAmountDisabled = name === "amount" && !!props.disabled;

    const showInfoIcon =
      !!(
        inventorySettings?.partyWiseItemRate &&
        partyWiseItemRate?.changed &&
        ((isSecondaryUnitEnabled && partyWiseItemRate?.secondary_unit) ||
          (!isSecondaryUnitEnabled && !partyWiseItemRate?.secondary_unit))
      ) &&
      !wholeSaleApplied &&
      !isUnitSelected;

    // the rate cell's right edge holds the currency suffix and up to two info
    // icons (the breakdown's 24px button, the party-wise rate's 20px icon);
    // the input keeps its value clear of them
    const rateIconCount = (rateBreakdown ? 1 : 0) + (showInfoIcon ? 1 : 0);
    const hasRateRightCluster = !!endIcon || rateIconCount > 0;
    const rateRightPadding = endIcon
      ? ["pr-10", "pr-16", "pr-[5.5rem]"][rateIconCount]
      : ["", "pr-10", "pr-16"][rateIconCount];

    useEffect(() => {
      if (partyWiseItemRate) {
        setShowUnitSelect(true);
      }
    }, [partyWiseItemRate]);

    return (
      <td
        className={cn(
          "relative p-0 h-12 border-border border",
          // the stacked cells need the extra room for their second line
          ((name === "rate" && showRateType) || name === "tax") && "h-14",
          // the faded input lets the row's hover shade through otherwise
          isAmountDisabled && "bg-background",
          className,
        )}
      >
        {name === "amount" && (
          <span
            className={cn(
              "absolute text-default inset-y-0 left-3 flex items-center pointer-events-none",
              isAmountDisabled && "opacity-60",
            )}
          >
            {startIcon}
          </span>
        )}
        {name === "rate" ? (
          // the minimum width leaves the value room beside the currency and
          // the info icons
          <div
            className={cn(
              "flex flex-col min-w-[10.5rem] h-full overflow-hidden bg-background hover:bg-secondary focus-within:ring-1 focus-within:ring-inset focus-within:ring-focus",
              props.disabled && "cursor-not-allowed hover:bg-background",
            )}
          >
            {/* a locked rate fades its value, currency and icons, not the cell */}
            <div
              className={cn(
                "relative flex-grow min-h-0",
                props.disabled && "opacity-60",
              )}
            >
              {startIcon && (
                <span className="absolute text-default inset-y-0 left-3 flex items-center pointer-events-none">
                  {startIcon}
                </span>
              )}
              <input
                ref={ref}
                value={String(value).replace(".", decimalSeparator)}
                onChange={handleChange}
                className={cn(
                  // py-0 keeps the value centred in the row against the
                  // currency affixes, which centre on the same box
                  "px-3 py-0 w-full h-full rounded-none outline-none bg-transparent hover:bg-transparent focus:ring-0 focus:ring-transparent focus:ring-offset-0 disabled:cursor-not-allowed [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
                  startIcon && "pl-10",
                  // room for whatever sits on the right, reserved even while
                  // the breakdown icon is hidden so the value never shifts
                  rateRightPadding,
                )}
                {...props}
              />
              {hasRateRightCluster && (
                <div className="absolute inset-y-0 right-2 flex items-center gap-1 pointer-events-none">
                  {endIcon && <span className="text-default">{endIcon}</span>}
                  {rateBreakdown && (
                    <RateBreakdownHoverCard
                      rate={value}
                      quantity={rateBreakdown.quantity}
                      taxPercent={rateBreakdown.taxPercent}
                      taxLabel={rateBreakdown.taxLabel}
                      unitTitle={rateBreakdown.unitTitle}
                      // shown only while the row is hovered or being edited,
                      // and kept while its card is open
                      className="opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 data-[state=open]:opacity-100"
                    />
                  )}
                  {showInfoIcon && (
                    <Tooltip>
                      <TooltipTrigger
                        type="button"
                        className="flex items-center pointer-events-auto"
                      >
                        <InfoIconBlueFilled />
                      </TooltipTrigger>
                      <TooltipContent
                        side="bottom"
                        title={t("partyWiseItemRateApplied")}
                      />
                    </Tooltip>
                  )}
                </div>
              )}
            </div>
            {showRateType && (
              <Select
                value={rateType}
                onValueChange={onRateTypeChange}
                // switching the pricing mode rewrites the rate too
                disabled={!!props.disabled}
              >
                {/* self-start keeps the chevron next to the label instead of
                    stretching it across the cell */}
                <SelectTrigger
                  intent="ghost"
                  className={cn(
                    "flex-shrink-0 self-start w-auto h-5 gap-1 px-3 py-0 mb-1 bg-transparent outline-none text-12 text-default-secondary hover:bg-transparent focus:ring-transparent focus:ring-0 focus:ring-offset-0",
                    // faded like the value above instead of the trigger's
                    // own disabled fill
                    "disabled:bg-transparent disabled:text-default-secondary disabled:opacity-60",
                  )}
                >
                  <SelectValue />
                </SelectTrigger>
                <SelectContent occupyAvailableHeight={false}>
                  {BILLING_RATE_TYPE_OPTIONS.map(({ label, value }) => (
                    <SelectItemWithItemText key={value} value={value}>
                      {t(label)}
                    </SelectItemWithItemText>
                  ))}
                </SelectContent>
              </Select>
            )}
          </div>
        ) : name === "tax" ? (
          <div
            className={cn(
              // capped so a long rate name truncates instead of widening the
              // column
              "flex flex-col h-full max-w-40 overflow-hidden bg-background hover:bg-secondary focus-within:ring-1 focus-within:ring-inset focus-within:ring-focus",
              // the trigger itself takes no pointer events once disabled, so
              // the cursor has to come from the cell around it
              props.disabled && "cursor-not-allowed hover:bg-background",
            )}
            title={
              (value !== NO_ITEM_TAX &&
                parseTaxRateOptionValue(value).taxName) ||
              undefined
            }
          >
            <Select value={value} {...props}>
              <SelectTrigger
                intent="ghost"
                // a row with no item, or a new row while item-wise tax is
                // off, cannot be taxed, so the cell reads as inert
                disabled={!!props.disabled}
                className={cn(
                  "flex-grow min-h-0 w-full p-3 bg-transparent rounded-none outline-none text-16 font-normal hover:bg-transparent focus:ring-transparent focus:ring-0 focus:ring-offset-0",
                  hasTaxAmount && "pb-0",
                )}
              >
                <SelectValue placeholder={t("none")} />
              </SelectTrigger>
              {/* the trigger is too narrow to size the list by, so the list
                  takes its own width, capped for long rate names */}
              <SelectContent occupyAvailableHeight={false} className="max-w-64">
                <SelectItemWithItemText value={NO_ITEM_TAX}>
                  {t("none")}
                </SelectItemWithItemText>
                {transformTaxOptions(taxRate).map(({ label, value }) => (
                  <SelectItemWithTruncatedText key={value} value={value}>
                    {label}
                  </SelectItemWithTruncatedText>
                ))}
              </SelectContent>
            </Select>
            {hasTaxAmount && (
              <span className="flex-shrink-0 px-3 pb-1 truncate text-12 text-default-secondary">
                {currencyFormatter(Number(taxAmount))}
              </span>
            )}
          </div>
        ) : name == "quantity" ? (
          // the minimum width keeps the value readable beside the stock
          // warning and the unit select
          <div className="relative min-w-[8.5rem] h-full">
            <input
              value={String(value).replace(".", decimalSeparator)}
              onChange={handleChange}
              ref={ref}
              className={cn(
                "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
                units.length > 0 && "pr-[65px]",
                showInsufficientStock && units.length > 0 && "pr-[90px]",
                showInsufficientStock && units.length === 0 && "pr-10",
              )}
              {...props}
            />

            <div className="absolute right-1 inset-y-0 flex items-center gap-1 pointer-events-none">
              {showInsufficientStock && (
                <Tooltip>
                  <TooltipTrigger
                    type="button"
                    className="flex items-center pointer-events-auto"
                  >
                    <InfoIconOrangeFilled />
                  </TooltipTrigger>
                  <TooltipContent
                    side="bottom"
                    title={t("insufficientStockCannotAddQuantity")}
                  />
                </Tooltip>
              )}
              {showUnitsSelect && units?.length > 0 && (
                <Select
                  value={currentUnitValue}
                  onValueChange={(unit) => {
                    const newValue = Number(unit);
                    // Skip if this is a programmatic change, not user interaction
                    if (programmaticUnitChangeRef?.current) {
                      programmaticUnitChangeRef.current = false;
                      return;
                    }
                    // Only trigger onUnitChange when user selects a different value
                    if (onUnitChange && newValue !== currentUnitValue) {
                      onUnitChange(newValue);
                    }
                  }}
                >
                  <SelectTrigger
                    intent="ghost"
                    className="p-1 h-7 pointer-events-auto"
                  >
                    <SelectValue placeholder="Unit" />
                  </SelectTrigger>
                  <SelectContent className="min-w-[8rem]">
                    {units.map(({ title, value }) => (
                      <SelectItemWithItemText key={value} value={value}>
                        {title}
                      </SelectItemWithItemText>
                    ))}
                  </SelectContent>
                </Select>
              )}
            </div>
          </div>
        ) : name === "discountPercent" ? (
          <div className="relative w-[8rem] mr-[1px] border-r border-border">
            <input
              className={cn(
                "p-3 pr-[25px] w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
              )}
              value={String(value).replace(".", decimalSeparator)}
              onChange={handleChange}
            />
            <span className="absolute right-2 inset-y-0 flex items-center">
              %
            </span>
          </div>
        ) : name === "discountAmount" ? (
          <div className="relative">
            <span className="absolute left-3 inset-y-0 flex items-center">
              {startIcon}
            </span>
            <input
              className={cn(
                "p-3 pl-10 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
              )}
              value={String(value).replace(".", decimalSeparator)}
              onChange={handleChange}
              {...props}
            />
          </div>
        ) : (
          <input
            className={cn(
              "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
              // the minimum width leaves the value room beside the currency,
              // the breakdown icon and the delete button
              name === "amount" && "min-w-[11.5rem]",
              name === "amount" && startIcon && "px-10",
              name === "amount" && endIcon && "pr-16",
              // room for the breakdown icon beside the delete button
              name === "amount" &&
                priceBreakdown &&
                (endIcon ? "pr-[5.75rem]" : "pr-[4.5rem]"),
              isAmountDisabled &&
                "opacity-60 cursor-not-allowed hover:bg-background",
              name === "rate" && startIcon && "pl-10",
              name === "rate" && endIcon && "pr-10",
              name === "rate" && endIcon && showInfoIcon && "pr-14",
            )}
            value={String(value).replace(".", decimalSeparator)}
            onChange={handleChange}
            {...props}
          />
        )}
        {name === "amount" && (
          <span
            className={cn(
              "absolute text-default inset-y-0 right-[38px] flex items-center pointer-events-none",
              priceBreakdown && "right-[66px]",
              isAmountDisabled && "opacity-60",
            )}
          >
            {endIcon}
          </span>
        )}
        {name === "amount" && priceBreakdown && (
          <span className="absolute inset-y-0 right-[38px] flex items-center">
            <PriceBreakdownHoverCard
              breakdown={priceBreakdown}
              // shown only while the row is hovered or being edited, and
              // kept while its card is open
              className="opacity-0 group-hover/row:opacity-100 group-focus-within/row:opacity-100 data-[state=open]:opacity-100"
            />
          </span>
        )}
        {name === "amount" && lastCell && (
          <span
            onClick={onDeleteClick}
            className="absolute inset-y-0 right-3 text-icon-error hover:text-icon-error flex items-center cursor-pointer"
          >
            <Tooltip>
              <TooltipTrigger asChild>
                <IconButton intent="ghost" size="1" label="Remove Item">
                  <TrashFillIcon />
                </IconButton>
              </TooltipTrigger>
              <TooltipContent title="Remove Item" />
            </Tooltip>
          </span>
        )}
      </td>
    );
  },
);
InvoiceInputCell.displayName = "InvoiceInputCell";

const DiscountCell = ({
  name,
  onChange,
  value,
  decimalPlace = 2,
  ...props
}) => {
  const country = useUserCountry();
  const decimalSeparator = useDecimalSeparator();
  const { startIcon, endIcon } = useCurrencyAffix();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) =>
    onChange(
      clampDecimalInput(e.target.value, {
        decimalSeparator,
        amountLength: country.amountLength,
        decimalPlace,
      }),
    );

  const handleChangeDiscountPercent = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) =>
    onChange(
      clampDecimalInput(e.target.value, {
        decimalSeparator,
        amountLength: country.amountLength,
        decimalPlace,
        integerTrimLength: 3,
      }),
    );
  return (
    <>
      {name === "discountPercent" ? (
        <div className="relative w-[5rem] mr-[1px] border-r border-border">
          <input
            className={cn(
              "p-3 pr-[25px] w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
            )}
            value={String(value).replace(".", decimalSeparator)}
            onChange={handleChangeDiscountPercent}
            {...props}
          />
          <span className="absolute right-2 inset-y-0 flex items-center">
            %
          </span>
        </div>
      ) : (
        // fills the rest of the discount cell so the row's hover shade never
        // shows in a gap beside it
        <div className="relative flex-1 min-w-[9rem]">
          <span className="absolute left-3 inset-y-0 flex items-center">
            {startIcon}
          </span>
          <input
            className={cn(
              "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
              startIcon && "pl-10",
              endIcon && "pr-10",
            )}
            value={String(value).replace(".", decimalSeparator)}
            onChange={handleChange}
            {...props}
          />
          <span className="absolute right-3 inset-y-0 flex items-center">
            {endIcon}
          </span>
        </div>
      )}
    </>
  );
};
export { InvoiceTableRow };
