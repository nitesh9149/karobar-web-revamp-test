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
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

const UnitsInputWIthSelect: any = UnitsInputWIthSelectBase;
const InputWithCurrencyPrefix: any = InputWithCurrencyPrefixBase;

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
      },
      discount: {
        discountPercent: Number(item?.discountPercent) || "",
        discountAmount: Number(item?.discountAmount) || "",
      },
      subtotal: 0,
    },
  });

  const currencyFormatter = useCurrencyPositionFormatter();

  const { setValue } = form;

  const quantity = Number(form.watch("quantity").stock);
  const rate = Number(form.watch("rate").price);

  const totalAMmount = quantity * rate;

  const discountPercent = form.watch("discount").discountPercent;

  const discountAmount = form.watch("discount").discountAmount;

  const subtotal = form.watch("subtotal");

  // useEffect(() => {
  //   if (discountPercent) {
  //     const disAmount = totalAMmount * (Number(discountPercent) / 100);
  //     setValue("discount", {
  //       discountPercent: discountPercent,
  //       discountAmount: Number(disAmount.toFixed(2)),
  //     });
  //   }
  // }, [totalAMmount, setValue]);

  useEffect(() => {
    const subTotal = Number(totalAMmount || 0) - Number(discountAmount || 0);
    setValue("subtotal", subTotal);
  }, [totalAMmount, discountAmount, setValue]);

  function onSubmit(data) {
    if (hasInsufficientStock) return;
    const billingData = {
      ...item,
      quantity: Number(data.quantity.stock),
      rate: Number(data.rate.price),
      discountPercent: data.discount.discountPercent,
      discountAmount: data.discount.discountAmount,
      isSecondaryUnit: data.quantity.type === "secondary" ? true : false,
      totalAmount: subtotal,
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

  const { preventOutOfStockSale, decimalPlaces } = useBusinessStore(
    useShallow((state) => ({
      preventOutOfStockSale:
        state.settings.inventorySettings?.preventOutOfStockSale,
      decimalPlaces: state.settings.inventorySettings?.decimalPlaces,
    })),
  );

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
                            form.setValue("rate", {
                              price: currentRate,
                            });
                          } else if (
                            Number(wholesaleQuantity) &&
                            unitType !== "secondary"
                          ) {
                            currentRate = Number(salesPrice ?? 0);
                            form.setValue("rate", {
                              price: currentRate,
                            });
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
                            newRate =
                              Number(secondaryUnitSalesPrice) > 0
                                ? Number(secondaryUnitSalesPrice)
                                : Number(salesPrice) > 0
                                  ? Number(salesPrice) /
                                    Number(conversionRate || 1)
                                  : 0;
                            form.setValue("rate", {
                              price: parseFloat(newRate.toFixed(2)),
                            });
                          } else if (
                            Number(quantity) >= Number(wholesaleQuantity) &&
                            Number(wholesaleQuantity)
                          ) {
                            newRate = parseFloat(wholesalePrice ?? 0);
                            form.setValue("rate", {
                              price: newRate,
                            });
                          } else {
                            newRate = parseFloat(salesPrice ?? 0);
                            form.setValue("rate", {
                              price: newRate,
                            });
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
                              form.setValue("rate", {
                                price: currentRate,
                              });
                            } else if (Number(wholesaleQuantity)) {
                              currentRate = parseFloat(salesPrice ?? 0);
                              form.setValue("rate", {
                                price: currentRate,
                              });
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
                    <FormControl>
                      <InputWithCurrencyPrefix
                        value={value.price}
                        intent="transparent"
                        onChange={(val) => {
                          onChange({ ...value, price: val });
                          // Recalculate discount amount based on new rate
                          if (discountPercent) {
                            const newTotalAmount = quantity * Number(val);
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
                        {...rest}
                      />
                    </FormControl>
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
            <div className="bg-surface-disabled p-3 rounded-4 flex justify-between">
              <BodyMd>{t("totalAmount")}:</BodyMd>
              <BodyMd className="font-medium">
                {currencyFormatter(subtotal)}
              </BodyMd>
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
      subtotal: z.coerce.number().optional(),
    })
    .refine((val) => val.quantity?.stock > 0, {
      message: t("quantityIsRequired"),
      path: ["quantity"],
    });
}

export { EditBillingItemDialog };
