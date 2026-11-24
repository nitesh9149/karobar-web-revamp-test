import { AlertCircleIcon, TrashIconRed } from "@/components/icons";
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
import { BodyMd } from "@/components/ui/typography";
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
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  BILLING_RATE_TYPE,
  NO_ITEM_TAX,
  getBillingItemTotals,
  getRateFromBillingItemAmount,
  toItemTaxPercent,
} from "@/components/sales/invoice-form-utils";
import { useState } from "react";
import { useIsSalesPriceEditingDisabled } from "@/hooks/use-staff-permission-check";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import { getTaxRateName, isQuickPosItemTaxable } from "../billing-item-utils";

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
      <DialogContentBordered title="editBillingItemDetails">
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

  const totalAMmount = quantity * rate;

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

  const { taxAmount, amount: subtotal } = getBillingItemTotals({
    rate,
    quantity,
    discountAmount,
    taxPercent: hasItemTax ? taxPercent : NO_ITEM_TAX,
    rateType,
  });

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
    if (itemDiscountPercent) {
      form.setValue("discount", {
        discountPercent,
        discountAmount: Number(
          (quantity * updatedRate * (itemDiscountPercent / 100)).toFixed(2),
        ),
      });
    }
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
      taxCode: hasItemTax
        ? getTaxRateName(taxRate, taxPercent) || item?.taxCode
        : "",
      taxAmount: Number(taxAmount.toFixed(2)),
      rateType,
      totalAmount: Number(subtotal.toFixed(2)),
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

  // Recalculate discount amount based on new rate
  function recalculateDiscountForRate(price) {
    if (!discountPercent) return;
    const newDiscountAmount =
      quantity * Number(price) * (Number(discountPercent) / 100);
    form.setValue("discount", {
      discountPercent: discountPercent,
      discountAmount: Number(newDiscountAmount.toFixed(2)),
    });
  }

  // a price picked from the item bills in the pricing mode it was saved with
  function setRate(price, withTax) {
    form.setValue("rate", {
      price,
      taxType: withTax ? "with" : "without",
    });
  }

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
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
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
                          // Recalculate discount amount based on new quantity
                          if (discountPercent) {
                            const newTotalAmount = Number(val) * currentRate;
                            const newDiscountAmount =
                              newTotalAmount * (Number(discountPercent) / 100);
                            form.setValue("discount", {
                              discountPercent: discountPercent,
                              discountAmount: Number(
                                newDiscountAmount.toFixed(2),
                              ),
                            });
                          }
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
                          // Recalculate discount amount based on new rate
                          if (discountPercent) {
                            const newTotalAmount = quantity * newRate;
                            const newDiscountAmount =
                              newTotalAmount * (Number(discountPercent) / 100);
                            form.setValue("discount", {
                              discountPercent: discountPercent,
                              discountAmount: Number(
                                newDiscountAmount.toFixed(2),
                              ),
                            });
                          }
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
                            // Recalculate discount amount based on new quantity
                            if (discountPercent) {
                              const newTotalAmount = Number(val) * currentRate;
                              const newDiscountAmount =
                                newTotalAmount *
                                (Number(discountPercent) / 100);
                              form.setValue("discount", {
                                discountPercent: discountPercent,
                                discountAmount: Number(
                                  newDiscountAmount.toFixed(2),
                                ),
                              });
                            }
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
                    <FormLabel>{t("rate")}</FormLabel>
                    {/* a taxed item's rate gets a with / without tax dropdown */}
                    {hasItemTax ? (
                      <PricesDropdownInput
                        placeholder=""
                        value={value}
                        intent="transparent"
                        disabled={isRateLocked}
                        onChange={(nextValue) => {
                          onChange(nextValue);
                          if (nextValue.price !== value.price) {
                            recalculateDiscountForRate(nextValue.price);
                          }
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
                            recalculateDiscountForRate(val);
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
            <FormField
              control={form.control}
              name="discount"
              render={({ field: { value, onChange } }) => (
                <FormItem>
                  <FormLabel className="font-normal text-16 flex-shrink-0">
                    {t("discount")}
                  </FormLabel>

                  <div className="flex items-center gap-2">
                    <FormControl>
                      <PositiveDecimalInput
                        endIcon="%"
                        intent="transparent"
                        containerClassName="w-[60%]"
                        value={String(value.discountPercent)}
                        onChange={(value) => {
                          const discountValue =
                            Number(value) < 100 ? value : 100;

                          onChange({
                            discountAmount:
                              Number(
                                (
                                  totalAMmount *
                                  (Number(discountValue) / 100)
                                ).toFixed(2),
                              ) || "",
                            discountPercent: discountValue,
                          });
                        }}
                      />
                    </FormControl>

                    <span className="material-symbols-outlined text-icon-primary !text-18">
                      link
                    </span>
                    <FormControl>
                      <InputWithCurrencyPrefix
                        intent="transparent"
                        value={value.discountAmount}
                        onChange={(value) => {
                          if (totalAMmount) {
                            let discountPercentValue = value
                              ? Number(
                                  ((value / totalAMmount) * 100).toFixed(2),
                                )
                              : "";
                            if (Number(discountPercentValue) >= 100) {
                              discountPercentValue = 100;
                              value = totalAMmount;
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
                </FormItem>
              )}
            />
            {isTaxableItem && (
              <FormField
                control={form.control}
                name="taxPercent"
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <FormLabel>{t("tax")}</FormLabel>
                    <div className="flex items-center gap-4">
                      <Select
                        value={value}
                        onValueChange={(selectedTaxPercent) => {
                          onChange(selectedTaxPercent);
                          // moving on or off "None" starts the rate on
                          // "without tax", like the invoice billing table
                          if (
                            selectedTaxPercent === NO_ITEM_TAX ||
                            value === NO_ITEM_TAX
                          ) {
                            form.setValue("rate", {
                              ...form.getValues("rate"),
                              taxType: "without",
                            });
                          }
                        }}
                      >
                        <FormControl>
                          <SelectTrigger
                            className="flex-shrink-0 w-auto min-w-[140px]"
                            size="2"
                            intent="transparent"
                          >
                            <SelectValue placeholder={t("none")} />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          <SelectItemWithItemText value={NO_ITEM_TAX}>
                            {t("none")}
                          </SelectItemWithItemText>
                          {taxRate?.map((rateEntry) => (
                            <SelectItemWithItemText
                              key={Object.keys(rateEntry)[0]}
                              value={Object.keys(rateEntry)[0]}
                            >
                              {rateEntry[Object.keys(rateEntry)[0]]}
                            </SelectItemWithItemText>
                          ))}
                        </SelectContent>
                      </Select>
                      <FormControl>
                        <InputWithCurrencyPrefix
                          disabled
                          value={hasItemTax ? Number(taxAmount.toFixed(2)) : 0}
                        />
                      </FormControl>
                    </div>
                  </FormItem>
                )}
              />
            )}
            <div className="bg-surface-disabled p-3 rounded-4 flex items-center justify-between gap-4">
              <BodyMd>{t("totalAmount")}</BodyMd>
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
                  className="h-7 px-0 py-0 text-right font-medium rounded-none border-0 border-b border-dashed border-hover hover:bg-transparent active:bg-transparent focus:ring-0 focus:ring-offset-0 focus:border-solid focus:border-primary-solid"
                />
              ) : (
                <button
                  type="button"
                  disabled={!canEditAmount}
                  onClick={() =>
                    setTypedAmount(
                      subtotal ? String(Number(subtotal.toFixed(2))) : "",
                    )
                  }
                  onFocus={() =>
                    setTypedAmount(
                      subtotal ? String(Number(subtotal.toFixed(2))) : "",
                    )
                  }
                  className="h-7 border-b border-dashed border-hover disabled:border-transparent disabled:cursor-not-allowed"
                >
                  <BodyMd className="font-medium">
                    {currencyFormatter(subtotal)}
                  </BodyMd>
                </button>
              )}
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
    })
    .refine((val) => val.quantity?.stock > 0, {
      message: t("quantityIsRequired"),
      path: ["quantity"],
    });
}

export { EditBillingItemDialog };
