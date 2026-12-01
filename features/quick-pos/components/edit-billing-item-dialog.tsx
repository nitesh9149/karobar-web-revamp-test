import {
  AlertCircleIcon,
  InfoOutlineSmIcon,
  TrashIconRed,
} from "@/components/icons";
import { InputWithCurrencyPrefix as InputWithCurrencyPrefixBase } from "@/components/input-with-currency-prefix";
import { UnitsInputWIthSelect as UnitsInputWIthSelectBase } from "@/components/inventory/add-item/low-stock-section";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input, PositiveDecimalInput } from "@/components/ui/input";
import { HeadingSm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useTranslation } from "@/lib/next-i18next";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { PricesDropdownInput as PricesDropdownInputBase } from "@/components/inventory/add-item/add-item-form";
import {
  Select,
  SelectContent as SelectContentBase,
  SelectItemWithItemText,
  SelectItemWithTruncatedText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BILLING_RATE_TYPE,
  NO_ITEM_TAX,
  getBillingItemDiscountBase,
  getBillingItemTotals,
  getRateFromBillingItemAmount,
  toItemTaxPercent,
} from "@/components/sales/invoice-form-utils";
import { useState } from "react";
import { useIsSalesPriceEditingDisabled } from "@/hooks/use-staff-permission-check";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import { getTaxRateName, isQuickPosItemTaxable } from "../billing-item-utils";
import {
  findTaxRate,
  findTaxRateOptionValue,
  parseTaxRateOptionValue,
  transformTaxOptions,
} from "@/utils";
import { RateBreakdownHoverCard } from "@/components/sales/rate-breakdown-hover-card";
import {
  PriceBreakdownHoverCard,
  getBillingItemPriceBreakdown,
} from "@/components/sales/price-breakdown-hover-card";

const UnitsInputWIthSelect: any = UnitsInputWIthSelectBase;
const InputWithCurrencyPrefix: any = InputWithCurrencyPrefixBase;
const PricesDropdownInput: any = PricesDropdownInputBase;
const SelectContent: any = SelectContentBase;

// the rate input's with / without tax dropdown speaks "with" / "without"
const toPriceTaxType = (rateType) =>
  rateType === BILLING_RATE_TYPE.with ? "with" : "without";

const EditBillingItemDialog = ({
  children,
  open,
  setOpen,
  item,
  update,
  index,
  remove,
}) => {
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title="editBillingItemDetails"
        className="max-w-[560px]"
      >
        <div>
          <EditBillingItemForm
            item={item}
            update={update}
            index={index}
            remove={remove}
            onSuccess={() => {
              setOpen(false);
            }}
          />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};

const EditBillingItemForm = ({ item, update, index, onSuccess, remove }) => {
  const { t } = useTranslation();
  const billingItemSchema = useBillingItemSchema();

  const form = useForm({
    resolver: zodResolver(billingItemSchema),
    defaultValues: {
      name: item?.title || "",
      quantity: {
        stock: Number(item?.quantity) || "",
        type: item?.isSecondaryUnit ? "secondary" : "primary",
      },
      rate: {
        price: Number(item?.rate) || "",
        taxType: toPriceTaxType(item?.rateType),
      },
      discount: {
        discountPercent: Number(item?.discountPercent) || "",
        discountAmount: Number(item?.discountAmount) || "",
      },
      taxPercent: toItemTaxPercent(item?.taxPercent),
      // the name of the tax rate the item is billed with, as rates can
      // repeat ("VAT 100%" and "GST 100%") while names are unique
      taxCode: item?.taxCode ?? "",
    },
  });

  const currencyFormatter = useCurrencyPositionFormatter();

  const { preventOutOfStockSale, decimalPlaces, taxRate } = useBusinessStore(
    useShallow((state) => ({
      preventOutOfStockSale:
        state.settings.inventorySettings?.preventOutOfStockSale,
      decimalPlaces: state.settings.inventorySettings?.decimalPlaces,
      taxRate: state.settings.taxRate,
    })),
  );
  const itemWiseTax = useItemWiseTaxEnabled();

  const quantity = Number(form.watch("quantity").stock);
  const rate = Number(form.watch("rate").price);
  const priceTaxType = form.watch("rate").taxType;

  const discountPercent = form.watch("discount").discountPercent;

  const discountAmount = form.watch("discount").discountAmount;

  const taxPercent = form.watch("taxPercent");
  const isTaxableItem = isQuickPosItemTaxable(item, itemWiseTax);
  const hasItemTax = isTaxableItem && taxPercent !== NO_ITEM_TAX;
  // an untaxed item has no pricing mode, so it bills without tax
  const rateType =
    hasItemTax && priceTaxType === "with"
      ? BILLING_RATE_TYPE.with
      : BILLING_RATE_TYPE.without;

  const billedTaxPercent = hasItemTax ? taxPercent : NO_ITEM_TAX;
  // what the discount percent is taken of: rate × quantity, before tax when
  // the rate carries it, like the mobile app
  const discountBase = getBillingItemDiscountBase({
    rate,
    quantity,
    taxPercent: billedTaxPercent,
    rateType,
  });
  const { taxAmount, amount } = getBillingItemTotals({
    rate,
    quantity,
    discountAmount,
    taxPercent: billedTaxPercent,
    rateType,
  });

  // the amount summary's subtotal is the quantity's worth before tax: a rate
  // that carries its tax has it taken out first, so subtotal + tax = total
  const priceBreakdown = getBillingItemPriceBreakdown({
    rate,
    quantity,
    discountAmount,
    taxPercent: billedTaxPercent,
    rateType,
    taxAmount,
    amount,
  });
  // a rate taken out of the tax settings since the item was billed is still
  // offered, under the name it was saved with, like the invoice billing table
  const savedTaxPercent = toItemTaxPercent(item?.taxPercent);
  const isSavedTaxRateListed = !!findTaxRate(
    taxRate,
    savedTaxPercent,
    item?.taxCode,
  );
  const itemTaxRates =
    savedTaxPercent !== NO_ITEM_TAX && item?.taxCode && !isSavedTaxRateListed
      ? [...(taxRate ?? []), { [savedTaxPercent]: item.taxCode }]
      : taxRate;
  const taxCode = form.watch("taxCode");
  // the rate picked: the one with the item's tax name at its percent, or the
  // first at its percent for an item with no name
  const taxName = getTaxRateName(itemTaxRates, taxPercent, taxCode) || taxCode;
  const taxLabel = taxName || `${taxPercent}%`;
  // like the invoice billing table: a rate that carries its tax is broken
  // down into its base rate, a taxed item's total into its discount and tax
  const showRateBreakdown =
    hasItemTax && rateType === BILLING_RATE_TYPE.with && rate > 0;
  const showPriceBreakdown = hasItemTax && amount > 0;

  // the total amount as typed while it is being edited; null otherwise, when
  // the total shown is the one worked out from the rate
  const [typedAmount, setTypedAmount] = useState<string | null>(null);
  // staff barred from editing the sales price keep the item's rate; the total
  // is locked too, since a typed total rewrites the rate
  const isRateLocked = useIsSalesPriceEditingDisabled();
  const canEditAmount =
    !isRateLocked && quantity > 0 && Number(discountPercent) !== 100;

  // a typed total is what the item is worth, so the rate is worked back from
  // it, like the invoice billing table's amount cell; the discount follows
  // its percent onto the new rate and the tax follows from both
  function handleAmountChange(value: string) {
    setTypedAmount(value);
    if (!quantity) return;
    const itemDiscountPercent = Number(discountPercent) || 0;
    const updatedRate = Number(
      getRateFromBillingItemAmount({
        amount: value,
        quantity,
        discountPercent: itemDiscountPercent,
        taxPercent: hasItemTax ? taxPercent : NO_ITEM_TAX,
        rateType,
      }).toFixed(2),
    );
    form.setValue("rate", { ...form.getValues("rate"), price: updatedRate });
    syncDiscountToPercent();
  }

  function onSubmit(data) {
    if (hasInsufficientStock) return;
    const billingData = {
      ...item,
      quantity: Number(data.quantity.stock),
      rate: Number(data.rate.price),
      discountPercent: data.discount.discountPercent,
      discountAmount: data.discount.discountAmount,
      isSecondaryUnit: data.quantity.type === "secondary" ? true : false,
      taxPercent: hasItemTax ? taxPercent : NO_ITEM_TAX,
      taxCode: hasItemTax ? taxName : "",
      taxAmount: Number(taxAmount.toFixed(2)),
      rateType,
      totalAmount: Number(amount.toFixed(2)),
    };
    update(index, billingData);
    onSuccess();
  }
  const salesPrice = item?.salesPrice;
  const primaryUnit = item?.primaryUnit;
  const secondaryUnit = item?.secondaryUnit;
  const conversionRate = item?.conversionRate;
  const secondaryUnitSalesPrice = item?.secondaryUnitSalesPrice;
  const wholesalePrice = item?.wholesalePrice;
  const wholesaleQuantity = item?.wholesaleQuantity;

  const unitType = form.watch("quantity").type;

  // the discount follows its percent onto the item's rate, pricing mode, tax
  // and quantity as they now stand in the form, taken before tax like the
  // mobile app; call it after setting whichever of them changed
  function syncDiscountToPercent() {
    if (!discountPercent) return;
    const { price, taxType } = form.getValues("rate");
    const currentTaxPercent = form.getValues("taxPercent");
    const isTaxed = isTaxableItem && currentTaxPercent !== NO_ITEM_TAX;
    const base = getBillingItemDiscountBase({
      rate: price,
      quantity: form.getValues("quantity").stock,
      taxPercent: isTaxed ? currentTaxPercent : NO_ITEM_TAX,
      rateType:
        isTaxed && taxType === "with"
          ? BILLING_RATE_TYPE.with
          : BILLING_RATE_TYPE.without,
    });
    form.setValue("discount", {
      discountPercent,
      discountAmount: Number(
        (base * (Number(discountPercent) / 100)).toFixed(2),
      ),
    });
  }

  // a price picked from the item bills in the pricing mode it was saved with
  function setRate(price, withTax) {
    form.setValue("rate", {
      price,
      taxType: withTax ? "with" : "without",
    });
  }

  // switching the pricing mode keeps the item's tax and total where they
  // are, like the invoice billing table: a rate that now carries its tax
  // grows by it, one that no longer does sheds it (144000 with 13% VAT
  // becomes 127433.63 without tax, and VAT is then added on top)
  function convertRateForTaxType(price, nextTaxType) {
    const currentRate = Number(price) || 0;
    if (!currentRate) return price;
    const taxFactor = 1 + (Number(taxPercent) || 0) / 100;
    const convertedRate =
      nextTaxType === "with"
        ? currentRate * taxFactor
        : currentRate / taxFactor;
    return Number(convertedRate.toFixed(2));
  }

  // moving on or off "None" starts the rate on "without tax"; the price
  // before tax stays put, so a rate that carries its tax is rebuilt on the new
  // percent (both like the invoice billing table)
  function handleTaxPercentChange(currentTaxPercent, selectedTaxPercent) {
    const nextTaxType =
      selectedTaxPercent === NO_ITEM_TAX || currentTaxPercent === NO_ITEM_TAX
        ? "without"
        : priceTaxType;
    const currentPercent =
      currentTaxPercent === NO_ITEM_TAX ? 0 : Number(currentTaxPercent) || 0;
    const nextPercent =
      selectedTaxPercent === NO_ITEM_TAX ? 0 : Number(selectedTaxPercent) || 0;
    const baseRate =
      rateType === BILLING_RATE_TYPE.with
        ? rate / (1 + currentPercent / 100)
        : rate;
    const updatedRate = Number(
      (nextTaxType === "with"
        ? baseRate * (1 + nextPercent / 100)
        : baseRate
      ).toFixed(2),
    );
    const rateChanged = !!rate && updatedRate !== rate;
    form.setValue("rate", {
      price: rateChanged ? updatedRate : form.getValues("rate").price,
      taxType: nextTaxType,
    });
    // the discount follows its percent onto the new rate
    if (rateChanged) syncDiscountToPercent();
  }

  const unitTitle = unitType === "secondary" ? secondaryUnit : primaryUnit;

  // Out-of-stock check
  const conversionRateNum = Number(conversionRate);
  const effectivePrimaryQuantity =
    unitType === "secondary" && conversionRateNum
      ? quantity / conversionRateNum
      : quantity;
  const isStockTracked =
    item?.itemType === "product" && item?.netQuantity != null;
  const hasInsufficientStock =
    !!preventOutOfStockSale &&
    isStockTracked &&
    quantity > 0 &&
    effectivePrimaryQuantity > Number(item?.netQuantity ?? 0);

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          form.handleSubmit(onSubmit)(e);
        }}
      >
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <FormField
              control={form.control}
              name="name"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>{t("itemName")}</FormLabel>
                  <FormControl>
                    <Input
                      disabled
                      intent="transparent"
                      placeholder="enterItemName"
                      autoComplete="off"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            {/* the quantity is wide enough for 8 digits, 2 decimals and the
                unit dropdown */}
            <div className="grid grid-cols-1 sm:grid-cols-[224px_1fr] gap-4">
              <FormField
                control={form.control}
                name="quantity"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>{t("quantity")}</FormLabel>
                    {primaryUnit && secondaryUnit ? (
                      <UnitsInputWIthSelect
                        decimalPlaces={decimalPlaces ?? 2}
                        intent="transparent"
                        value={value}
                        onChange={onChange}
                        onInputChange={(val) => {
                          onChange({ ...value, stock: val });
                          let currentRate = rate;
                          if (
                            Number(val) >= Number(wholesaleQuantity) &&
                            Number(wholesaleQuantity) &&
                            unitType !== "secondary"
                          ) {
                            currentRate = Number(wholesalePrice ?? 0);
                            setRate(currentRate, item?.wholesalePriceWithTax);
                          } else if (
                            Number(wholesaleQuantity) &&
                            unitType !== "secondary"
                          ) {
                            currentRate = Number(salesPrice ?? 0);
                            setRate(currentRate, item?.salesPriceWithTax);
                          }
                          // the discount follows its percent onto the new
                          // quantity
                          syncDiscountToPercent();
                        }}
                        onSelectChange={(val) => {
                          onChange({ ...value, type: val });
                          let newRate = 0;
                          if (val === "secondary") {
                            //if the type is secondary use secondary_unit_Sales_price else sales or purchase_price divided by conversion_rate
                            const hasSecondaryUnitSalesPrice =
                              Number(secondaryUnitSalesPrice) > 0;
                            newRate = hasSecondaryUnitSalesPrice
                              ? Number(secondaryUnitSalesPrice)
                              : Number(salesPrice) > 0
                                ? Number(salesPrice) /
                                  Number(conversionRate || 1)
                                : 0;
                            setRate(
                              parseFloat(newRate.toFixed(2)),
                              hasSecondaryUnitSalesPrice
                                ? item?.secondarySalesPriceWithTax
                                : item?.salesPriceWithTax,
                            );
                          } else if (
                            Number(quantity) >= Number(wholesaleQuantity) &&
                            Number(wholesaleQuantity)
                          ) {
                            newRate = parseFloat(wholesalePrice ?? 0);
                            setRate(newRate, item?.wholesalePriceWithTax);
                          } else {
                            newRate = parseFloat(salesPrice ?? 0);
                            setRate(newRate, item?.salesPriceWithTax);
                          }
                          // the discount follows its percent onto the new rate
                          syncDiscountToPercent();
                        }}
                        conversionRate={conversionRate || 1}
                        options={[
                          {
                            value: "primary",
                            label: primaryUnit,
                          },
                          {
                            value: "secondary",
                            label: secondaryUnit,
                          },
                        ]}
                        {...rest}
                      />
                    ) : (
                      <FormControl>
                        <PositiveDecimalInput
                          decimalPlace={decimalPlaces ?? 2}
                          intent="transparent"
                          value={String(value.stock)}
                          onChange={(val) => {
                            onChange({ ...value, stock: val });
                            let currentRate = rate;
                            if (
                              Number(val) >= Number(wholesaleQuantity) &&
                              Number(wholesaleQuantity)
                            ) {
                              currentRate = parseFloat(wholesalePrice ?? 0);
                              setRate(currentRate, item?.wholesalePriceWithTax);
                            } else if (Number(wholesaleQuantity)) {
                              currentRate = parseFloat(salesPrice ?? 0);
                              setRate(currentRate, item?.salesPriceWithTax);
                            }
                            // the discount follows its percent onto the new
                            // quantity
                            syncDiscountToPercent();
                          }}
                          className={primaryUnit && "pr-16"}
                          endIcon={primaryUnit}
                          {...rest}
                        />
                      </FormControl>
                    )}
                    {hasInsufficientStock ? (
                      <p className="flex items-center gap-2 text-error text-16 font-normal">
                        <span className="text-icon-error">
                          <AlertCircleIcon />
                        </span>
                        <span className="text-error">
                          {t("insufficientStockCannotAddQuantity")}
                        </span>
                      </p>
                    ) : (
                      <FormMessage />
                    )}
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="rate"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>{t("ratePricePerUnit")}</FormLabel>
                    {/* a taxed item's rate gets a with / without tax dropdown */}
                    {hasItemTax ? (
                      <PricesDropdownInput
                        placeholder=""
                        value={value}
                        intent="transparent"
                        disabled={isRateLocked}
                        onChange={(nextValue) => {
                          const price =
                            nextValue.taxType !== value.taxType
                              ? convertRateForTaxType(
                                  nextValue.price,
                                  nextValue.taxType,
                                )
                              : nextValue.price;
                          onChange({ ...nextValue, price });
                          // the discount follows its percent onto the new rate
                          // or pricing mode
                          syncDiscountToPercent();
                        }}
                        {...rest}
                      />
                    ) : (
                      <FormControl>
                        <InputWithCurrencyPrefix
                          value={value.price}
                          intent="transparent"
                          disabled={isRateLocked}
                          onChange={(val) => {
                            onChange({ ...value, price: val });
                            syncDiscountToPercent();
                          }}
                          {...rest}
                        />
                      </FormControl>
                    )}
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="flex flex-col gap-4 p-4 rounded-4 border border-soft bg-background">
              <HeadingSm className="pb-3 border-b border-soft">
                {t("amountSummary")}
              </HeadingSm>
              {/* the quantity's worth before discount and tax */}
              <div className="flex items-center justify-between gap-4">
                <div className="flex flex-wrap items-center gap-x-1.5 min-w-0">
                  <span className="text-14 font-medium text-default">
                    {t("subTotal")}
                  </span>
                  <span className="text-12 text-default-tertiary">
                    {t(hasItemTax ? "baseRateTimesQty" : "rateTimesQty")}
                  </span>
                  {showRateBreakdown && (
                    <RateBreakdownHoverCard
                      rate={rate}
                      quantity={quantity}
                      taxPercent={taxPercent}
                      taxLabel={taxLabel}
                      unitTitle={unitTitle}
                      icon={<InfoOutlineSmIcon />}
                    />
                  )}
                </div>
                <span className="text-14 text-default-tertiary whitespace-nowrap">
                  {currencyFormatter(priceBreakdown.subtotal)}
                </span>
              </div>
              <FormField
                control={form.control}
                name="discount"
                render={({ field: { value, onChange } }) => (
                  <FormItem className="flex-row items-center justify-between gap-4">
                    <FormLabel className="font-medium flex-shrink-0">
                      {t("discount")}
                    </FormLabel>

                    <div className="flex items-center gap-2 w-[78%]">
                      <FormControl>
                        <PositiveDecimalInput
                          endIcon="%"
                          intent="transparent"
                          containerClassName="flex-1 min-w-0"
                          value={String(value.discountPercent)}
                          onChange={(value) => {
                            const discountValue =
                              Number(value) < 100 ? value : 100;

                            onChange({
                              discountAmount:
                                Number(
                                  (
                                    discountBase *
                                    (Number(discountValue) / 100)
                                  ).toFixed(2),
                                ) || "",
                              discountPercent: discountValue,
                            });
                          }}
                        />
                      </FormControl>

                      <span className="material-symbols-outlined text-icon-primary !text-18 flex-shrink-0">
                        link
                      </span>
                      <div className="w-1/2 flex-shrink-0">
                        <FormControl>
                          <InputWithCurrencyPrefix
                            intent="transparent"
                            value={value.discountAmount}
                            onChange={(value) => {
                              if (discountBase) {
                                let discountPercentValue = value
                                  ? Number(
                                      ((value / discountBase) * 100).toFixed(2),
                                    )
                                  : "";
                                if (Number(discountPercentValue) >= 100) {
                                  discountPercentValue = 100;
                                  value = Number(discountBase.toFixed(2));
                                }
                                onChange({
                                  discountPercent: discountPercentValue,
                                  discountAmount: value,
                                });
                              }
                            }}
                          />
                        </FormControl>
                      </div>
                    </div>
                  </FormItem>
                )}
              />
              {isTaxableItem && (
                <FormField
                  control={form.control}
                  name="taxPercent"
                  render={({ field: { value, onChange } }) => (
                    <FormItem className="flex-row items-center justify-between gap-4">
                      <FormLabel className="font-medium flex-shrink-0">
                        {t("tax")}
                      </FormLabel>
                      <div className="flex items-center gap-2 w-[78%]">
                        <Select
                          // the option is picked by percent and name, as
                          // rates can repeat while names are unique
                          value={
                            value === NO_ITEM_TAX
                              ? NO_ITEM_TAX
                              : (findTaxRateOptionValue(
                                  itemTaxRates,
                                  value,
                                  taxCode,
                                ) ?? value)
                          }
                          onValueChange={(selectedValue) => {
                            const {
                              taxPercent: selectedTaxPercent,
                              taxName: selectedTaxName,
                            } =
                              selectedValue === NO_ITEM_TAX
                                ? { taxPercent: NO_ITEM_TAX, taxName: "" }
                                : parseTaxRateOptionValue(selectedValue);
                            onChange(selectedTaxPercent);
                            form.setValue("taxCode", selectedTaxName);
                            handleTaxPercentChange(value, selectedTaxPercent);
                          }}
                        >
                          <FormControl>
                            <SelectTrigger
                              className="flex-1 min-w-0"
                              size="2"
                              intent="transparent"
                              title={
                                (value !== NO_ITEM_TAX && taxName) || undefined
                              }
                            >
                              <SelectValue placeholder={t("none")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="max-w-64">
                            <SelectItemWithItemText value={NO_ITEM_TAX}>
                              {t("none")}
                            </SelectItemWithItemText>
                            {transformTaxOptions(itemTaxRates).map(
                              ({ label, value: optionValue }) => (
                                <SelectItemWithTruncatedText
                                  key={optionValue}
                                  value={optionValue}
                                >
                                  {label}
                                </SelectItemWithTruncatedText>
                              ),
                            )}
                          </SelectContent>
                        </Select>
                        <div className="w-1/2 flex-shrink-0">
                          <FormControl>
                            <InputWithCurrencyPrefix
                              disabled
                              value={
                                hasItemTax ? Number(taxAmount.toFixed(2)) : 0
                              }
                            />
                          </FormControl>
                        </div>
                      </div>
                    </FormItem>
                  )}
                />
              )}
              <div className="flex items-center justify-between gap-4 pt-4 border-t border-soft">
                <div className="flex items-center gap-1">
                  <span className="text-16 font-medium text-default">
                    {t("totalAmount")}
                  </span>
                  {showPriceBreakdown && (
                    <PriceBreakdownHoverCard
                      breakdown={priceBreakdown}
                      icon={<InfoOutlineSmIcon />}
                    />
                  )}
                </div>
                {/* the total reads as text with a dashed underline and turns
                    into an input once clicked or tabbed into */}
                {typedAmount !== null ? (
                  <PositiveDecimalInput
                    autoFocus
                    intent="transparent"
                    value={typedAmount}
                    onChange={handleAmountChange}
                    onBlur={() => setTypedAmount(null)}
                    containerClassName="w-40"
                    className="h-7 px-0 py-0 text-right text-16 font-semibold rounded-none border-0 border-b border-dashed border-hover hover:bg-transparent active:bg-transparent focus:ring-0 focus:ring-offset-0 focus:border-solid focus:border-primary-solid"
                  />
                ) : (
                  <button
                    type="button"
                    disabled={!canEditAmount}
                    onClick={() =>
                      setTypedAmount(
                        amount ? String(Number(amount.toFixed(2))) : "",
                      )
                    }
                    onFocus={() =>
                      setTypedAmount(
                        amount ? String(Number(amount.toFixed(2))) : "",
                      )
                    }
                    className="h-7 border-b border-dashed border-hover disabled:border-transparent disabled:cursor-not-allowed"
                  >
                    <span className="text-16 font-semibold text-default whitespace-nowrap">
                      {currencyFormatter(amount)}
                    </span>
                  </button>
                )}
              </div>
            </div>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered className="justify-between">
          <Button
            iconStart={TrashIconRed}
            onClick={() => {
              remove(index);
              onSuccess();
            }}
            intent="ghost"
            className="text-error"
          >
            {t("remove")}
          </Button>
          <div className="flex items-center gap-3">
            <DialogClose asChild>
              <Button intent="outline">{t("cancel")}</Button>
            </DialogClose>

            <Button type="submit" disabled={hasInsufficientStock}>
              {t("saveItem")}
            </Button>
          </div>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

function useBillingItemSchema() {
  const { t } = useTranslation();
  return z
    .object({
      name: z.any(),
      quantity: z.object({
        stock: z.coerce.number(),
        type: z.string(),
      }),
      rate: z.any(),
      discount: z.any(),
      taxPercent: z.string(),
      taxCode: z.string().optional(),
    })
    .refine((val) => val.quantity?.stock > 0, {
      message: t("quantityIsRequired"),
      path: ["quantity"],
    });
}

export { EditBillingItemDialog };
