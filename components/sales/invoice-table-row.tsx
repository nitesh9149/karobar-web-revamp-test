import { FormField, FormItem } from "@/components/ui/form";
import { ItemsComboBox } from "@/components/items-combo-box";
import { TableRow } from "@/components/ui/table";
import { InfoIconBlueFilled, TrashFillIcon } from "@/components/icons";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { cn } from "@/utils";
import { IconButton } from "@/components/ui/icon-button";
import React, { useEffect, useRef, useState } from "react";
import { useUserStore } from "@/stores/user";
import { AddNewItemDialog } from "./add-new-item-dialog";
import { currencies, CurrencyPositionEnum } from "@/config/region";
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { usePartyWiseItemRate } from "@/query-mutations/inventory";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";
import { authAxios } from "@/lib/axios";

const InvoiceTableRow = ({
  settings,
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
  type,
  setIsTotalDiscountFocused,
  deletedItems,
  setDeletedItems,
}) => {
  const [showItemDialog, setShowItemDialog] = useState(false);
  const [itemName, setItemName] = useState("");
  const [units, setUnits] = useState([]);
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
  const [partyWiseItemRate, setPartyWiseItemRate] = useState(null);

  const { inventorySettings } = useBusinessStore(
    useShallow((state) => ({
      inventorySettings: state.settings.inventorySettings,
    })),
  );

  const partyIdx = form.getValues("party")?.idx;

  const inputRef = useRef();
  const barcodeInitializedRef = useRef(false);
  const programmaticUnitChangeRef = useRef(false);
  const userOverriddenUnitRef = useRef(false);

  const isPurchase = type === "purchase" || type === "purchase-return";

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

  const taxPercent =
    invoiceItems[index]?.taxPercent === "None"
      ? 0
      : invoiceItems[index]?.taxPercent;

  const { setValue } = form;

  const disablePartyWiseItemRate =
    !inventorySettings?.partyWiseItemRate ||
    partyIdx === "cash" ||
    partyIdx === undefined;

  useEffect(() => {
    if (!isAmountFocused && quantity) {
      const normalAmount = quantity * rate;

      const discountAmount = isDiscountAmountFocused
        ? getDiscountAmount
        : (normalAmount * Number(discountPercent)) / 100;

      if (!isDiscountAmountFocused) {
        const calculatedDiscountAmount =
          (Number(discountPercent) / 100) * normalAmount;
        setValue(
          `invoiceItems.${index}.discountAmount`,
          Number(calculatedDiscountAmount.toFixed(2)) || "",
        );
      }

      const discountedAmount = normalAmount - discountAmount;
      const taxAmount = (discountedAmount * Number(taxPercent)) / 100;
      const amount = normalAmount - discountAmount + taxAmount;

      // setValue(
      //   `invoiceItems.${index}.taxAmount`,
      //   Number(taxAmount.toFixed(2)) || ""
      // );
      setValue(`invoiceItems.${index}.amount`, Number(amount.toFixed(2)));
    }
  }, [
    quantity,
    rate,
    discountPercent,
    getDiscountAmount,
    taxPercent,
    setValue,
    index,
    isDiscountAmountFocused,
    isAmountFocused,
  ]);

  useEffect(() => {
    if (editMode && isInitialMount) {
      const units = [];
      if (itemField?.name?.primary_unit_title) {
        units.push({ title: itemField?.name?.primary_unit_title, value: 0 });
      }
      if (itemField?.name?.secondary_unit_title) {
        units.push({
          title: itemField?.name?.secondary_unit_title,
          value: itemField?.name?.conversion_rate,
        });
      }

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

      const units = [];
      if (itemField?.name?.primary_unit_title) {
        units.push({
          title: itemField?.name?.primary_unit_title,
          value: 0,
        });
      }
      if (itemField?.name?.secondary_unit_title) {
        units.push({
          title: itemField?.name?.secondary_unit_title,
          value: itemField?.name?.conversion_rate,
        });
      }
      setUnits(units);

      setCurrentUnitValue(0);

      const invoiceItemsIdxSet = new Set(invoiceItems?.map((obj) => obj.idx));
      const missingObjects = transactionItems?.filter(
        (obj) => !invoiceItemsIdxSet?.has(obj?.idx),
      );

      if (missingObjects?.length) {
        setDeletedItems([
          ...missingObjects?.map((item) => {
            return {
              itemTransaction: item.idx,
              itemIdx: item?.item,
            };
          }),
        ]);
      }
    }
  }, [itemField?.fromBarcodeScan]);

  return (
    <>
      <TableRow className="border-none">
        <td className="relative p-0 h-12 border-border border border-l-0 w-4">
          <div className="flex items-center justify-center">{index + 1}</div>
        </td>
        <FormField
          control={form.control}
          name={`invoiceItems.${index}.name`}
          render={({ field: { value, onChange, ...rest } }) => (
            <td className="relative p-0 h-12 border-border border border-l-0 pl-[1px]">
              <FormItem className="h-full">
                <ItemsComboBox
                  isInvoiceInput={true}
                  isPurchase={isPurchase}
                  // autoFocus={
                  //   transactionSettings.setCashSaleByDefault && !editMode
                  // }
                  className={cn("relative xl:min-w-[17rem] 2xl:min-w-[25rem]")}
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
                      if (disablePartyWiseItemRate) {
                        form.setValue(
                          `invoiceItems.${index}.rate`,
                          isPurchase
                            ? Number(data?.purchase_price)
                            : Number(data?.sales_price),
                        );
                      } else {
                        await getPartyWiseItemRate(data?.idx);
                      }
                      form.setValue(
                        `invoiceItems.${index}.secondaryUnit`,
                        false,
                      );

                      form.setValue(
                        `invoiceItems.${index}.taxPercent`,
                        data?.tax_rate,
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
                      const units = [];
                      if (data?.primary_unit_title) {
                        units.push({
                          title: data?.primary_unit_title,
                          value: 0,
                        });
                      }
                      if (data?.secondary_unit_title) {
                        units.push({
                          title: data?.secondary_unit_title,
                          value: data?.conversion_rate,
                        });
                      }
                      setUnits(units);
                      setCurrentUnitValue(0);
                      if (index === totalFields - 1) {
                        append(
                          {
                            idx: "",
                            name: "",
                            quantity: "",
                            rate: "",
                            discountPercent: "",
                            discountAmount: "",
                            taxPercent: "",
                            taxAmount: "",
                            amount: "",
                          },
                          { shouldFocus: false },
                        );
                      }
                      const invoiceItemsIdxSet = new Set(
                        invoiceItems?.map((obj) => obj.idx),
                      );
                      const missingObjects = transactionItems?.filter(
                        (obj) => !invoiceItemsIdxSet?.has(obj?.idx),
                      );
                      if (missingObjects?.length) {
                        setDeletedItems([
                          ...missingObjects?.map((item) => {
                            return {
                              itemTransaction: item.idx,
                              itemIdx: item?.item,
                            };
                          }),
                        ]);
                      }
                    }
                  }}
                  addNewRow={() => {
                    if (index === totalFields - 1) {
                      append(
                        {
                          idx: "",
                          name: "",
                          quantity: "",
                          rate: "",
                          discountPercent: "",
                          discountAmount: "",
                          taxPercent: "",
                          taxAmount: "",
                          amount: "",
                        },
                        { shouldFocus: false },
                      );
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
                partyWiseItemRate={partyWiseItemRate}
                currentUnitValue={currentUnitValue}
                programmaticUnitChangeRef={programmaticUnitChangeRef}
                onUnitChange={(conversionRate) => {
                  setIsTotalDiscountFocused(false);
                  setIsDiscountAmountFocused(false);
                  const SaleOrPurchasePriceForUnit = isPurchase
                    ? invoiceItems[index]?.name?.purchase_price
                    : invoiceItems[index]?.name?.sales_price;

                  const wholesalePriceOrSalePrice =
                    Number(quantity) >= wholeSale.wholesaleQuantity &&
                    wholeSale.wholesaleQuantity
                      ? wholeSale.wholesalePrice
                      : SaleOrPurchasePriceForUnit;

                  const salesPrice =
                    secondaryUnitSalesPrice && conversionRate && !isPurchase
                      ? secondaryUnitSalesPrice
                      : conversionRate
                        ? Number(
                            (
                              Number(SaleOrPurchasePriceForUnit) /
                              conversionRate
                            ).toFixed(2),
                          )
                        : Number(
                            editMode && transactionItem
                              ? transactionSaleOrPurchasePrice
                              : wholesalePriceOrSalePrice,
                          );

                  form.setValue(`invoiceItems.${index}.rate`, salesPrice);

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
                  } else if (
                    wholeSale.wholesaleQuantity &&
                    !isSecondaryUnitEnabled
                  ) {
                    form.setValue(
                      `invoiceItems.${index}.rate`,
                      Number(SaleOrPurchasePrice),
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
                    const totalAmount =
                      Number(invoiceItems[index]?.quantity) *
                      Number(invoiceItems[index]?.rate);
                    const calculatedDiscountAmount =
                      (Number(discountValue) / 100) * totalAmount;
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
                    const totalAmount =
                      Number(invoiceItems[index]?.quantity) *
                      Number(invoiceItems[index]?.rate);
                    if (totalAmount) {
                      const discountPercent = Number(
                        ((Number(value) * 100) / totalAmount).toFixed(2),
                      );
                      if (discountPercent >= 100) {
                        form.setValue(
                          `invoiceItems.${index}.discountPercent`,
                          100,
                        );
                        field.onChange(Number(totalAmount.toFixed(2)));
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
        {/* {settings?.itemWiseTax && (
          <FormField
            control={form.control}
            name={`invoiceItems.${index}.taxPercent`}
            render={({ field }) => {
              return (
                <InvoiceInputCell
                  className="flex border-l-0"
                  value={field.value}
                  name="tax"
                  taxRate={taxRate}
                  type="number"
                  taxAmount={invoiceItems[index]?.taxAmount}
                  onValueChange={(taxPercent) => {
                    field.onChange(taxPercent);
                    const totalAmount =
                      invoiceItems[index]?.rate * invoiceItems[index]?.quantity;
                    const taxAmount =
                      taxPercent === "None"
                        ? 0
                        : totalAmount * (Number(taxPercent) / 100);
                    form.setValue(`invoiceItems.${index}.taxAmount`, taxAmount);
                  }}
                />
              );
            }}
          />
        )} */}
        <FormField
          control={form.control}
          name={`invoiceItems.${index}.amount`}
          render={({ field }) => {
            const handleAmountChange = (value) => {
              setIsTotalDiscountFocused(false);
              setIsDiscountAmountFocused(false);
              field.onChange(value);
              const totalAmount =
                Number(invoiceItems[index]?.quantity) *
                Number(invoiceItems[index]?.rate);
              if (Number(invoiceItems[index]?.discountPercent) && totalAmount) {
                const rate =
                  Number(value) /
                  (Number(invoiceItems[index]?.quantity) *
                    (1 - Number(invoiceItems[index]?.discountPercent) / 100));
                const discAmount =
                  Number(invoiceItems[index]?.quantity) *
                  rate *
                  (Number(invoiceItems[index]?.discountPercent) / 100);
                form.setValue(
                  `invoiceItems.${index}.rate`,
                  Number(rate.toFixed(2)),
                );
                form.setValue(
                  `invoiceItems.${index}.discountAmount`,
                  Number(discAmount.toFixed(2)),
                );
              } else if (Number(invoiceItems[index]?.quantity)) {
                const rate =
                  Number(value) / Number(invoiceItems[index]?.quantity);
                form.setValue(
                  `invoiceItems.${index}.rate`,
                  Number(rate.toFixed(2)),
                );
              }
              if (!value) {
                form.setValue("totalAmount", "");
              }
            };

            return (
              <InvoiceInputCell
                value={field.value}
                name="amount"
                disabled={Number(invoiceItems[index]?.discountPercent) === 100}
                className="border-r-0 pr-[1px]"
                lastCell={true}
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
          setTimeout(() => {
            inputRef.current.focus();
          }, 0);

          const units = [];
          if (data?.primary_unit_title) {
            units.push({ title: data?.primary_unit_title, value: 0 });
          }
          if (data?.secondary_unit_title) {
            units.push({
              title: data?.secondary_unit_title,
              value: data?.conversion_rate,
            });
          }
          setUnits(units);
          setCurrentUnitValue(0);
          const invoiceItemsIdxSet = new Set(
            invoiceItems?.map((obj) => obj.idx),
          );
          const missingObjects = transactionItems?.filter(
            (obj) => !invoiceItemsIdxSet?.has(obj?.idx),
          );

          if (missingObjects?.length) {
            setDeletedItems([
              ...missingObjects?.map((item) => {
                return {
                  itemTransaction: item.idx,
                  itemIdx: item?.item,
                };
              }),
            ]);
          }
        }}
      />
    </>
  );
};
const InvoiceInputCell = React.forwardRef(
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
      partyWiseItemRate = null,
      value,
      isSecondaryUnitEnabled = false,
      isUnitSelected = false,
      wholeSaleApplied = false,
      disablePartyWiseItemRate = true,
      ...props
    },
    ref,
  ) => {
    const country = useUserCountry();
    const { inventorySettings } = useBusinessStore(
      useShallow((state) => ({
        inventorySettings: state.settings.inventorySettings,
      })),
    );
    const [showUnitsSelect, setShowUnitSelect] = useState(
      disablePartyWiseItemRate,
    );

    const parts = new Intl.NumberFormat(
      country.intlCodeForNumberFormat,
    ).formatToParts(123.23);

    const decimalSeparator = parts.find((part) => {
      if (part.type === "decimal") {
        return part.value;
      }
    })!.value;

    const regex = new RegExp(`[^\\d\\${decimalSeparator}]`, "g");

    const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
      let input = e.target.value;

      input = input.replace(regex, "");

      const parts = input.split(decimalSeparator);

      let output = "";

      if (parts[0].length > country.amountLength) {
        parts[0] = parts[0].substring(0, country.amountLength);
      }

      if (parts.length > 1 && parts[1].length > decimalPlace) {
        parts[1] = parts[1].substring(0, decimalPlace);
      }

      output =
        parts.length > 1 ? parts[0] + decimalSeparator + parts[1] : parts[0];
      onChange(output.replace(decimalSeparator, "."));
    };

    const { preferences } = useUserStore();

    const isCurrencyPositionStart =
      preferences.currencyPosition.toLowerCase() === CurrencyPositionEnum.start;
    const { t } = useTranslation();
    const translatedCurrencyCode = t(preferences.currency.translation || "npr");
    const startIcon = isCurrencyPositionStart ? translatedCurrencyCode : null;

    const removeTrailingDot = translatedCurrencyCode.includes(".")
      ? translatedCurrencyCode.slice(0, translatedCurrencyCode.length - 1)
      : translatedCurrencyCode;

    const endIcon = isCurrencyPositionStart ? null : removeTrailingDot;

    const showInfoIcon =
      !!(
        inventorySettings?.partyWiseItemRate &&
        partyWiseItemRate?.changed &&
        ((isSecondaryUnitEnabled && partyWiseItemRate?.secondary_unit) ||
          (!isSecondaryUnitEnabled && !partyWiseItemRate?.secondary_unit))
      ) &&
      !wholeSaleApplied &&
      !isUnitSelected;

    useEffect(() => {
      if (partyWiseItemRate) {
        setShowUnitSelect(true);
      }
    }, [partyWiseItemRate]);

    return (
      <td className={cn("relative p-0 h-12 border-border border", className)}>
        {(name === "amount" || name === "rate") && (
          <span className="absolute text-default inset-y-0 left-3 flex items-center pointer-events-none">
            {startIcon}
          </span>
        )}
        {name === "tax" ? (
          <>
            <div className="relative">
              <div className="border-r border-border h-full absolute px-1 flex items-center">
                <Select {...props}>
                  <SelectTrigger
                    intent="ghost"
                    className="w-12 text-16 m-auto p-1"
                    endIcon={<PercentIcon />}
                  >
                    <SelectValue>
                      {props.value === "None" ? "" : Number(props.value)}
                    </SelectValue>
                  </SelectTrigger>
                  <SelectContent>
                    {taxRate?.map((item) => (
                      <SelectItemWithItemText
                        key={Object.keys(item)[0]}
                        value={Object.keys(item)[0]}
                      >
                        {item[Object.keys(item)[0]]}
                      </SelectItemWithItemText>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <span className="absolute text-default inset-y-0 left-[4rem] flex items-center pointer-events-none">
                {startIcon}
              </span>
              <input
                value={taxAmount}
                className={cn(
                  "p-3 pl-[92px] w-full h-full ml-[1px] rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
                )}
                readOnly
              />
            </div>
          </>
        ) : name == "quantity" ? (
          <div className="relative h-full">
            <input
              value={String(value).replace(".", decimalSeparator)}
              onChange={handleChange}
              ref={ref}
              className={cn(
                "p-3 w-full h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
                units.length > 0 && "pr-[65px]",
              )}
              {...props}
            />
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
                  className="absolute right-1 bottom-1 top-1 my-auto p-1 h-7"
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
              name === "amount" && startIcon && "px-10",
              name === "amount" && endIcon && "pr-16",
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
          <span className="absolute text-default inset-y-0 right-[38px] flex items-center pointer-events-none">
            {endIcon}
          </span>
        )}
        {name === "rate" && (
          <span
            className={cn(
              "absolute text-default inset-y-0 right-2 flex items-center pointer-events-none",
              showInfoIcon && "right-8",
            )}
          >
            {endIcon}
          </span>
        )}
        {name === "rate" && showInfoIcon && (
          <Tooltip>
            <TooltipTrigger type="button">
              <span className="absolute text-default inset-y-0 right-2 flex items-center">
                <InfoIconBlueFilled />
              </span>
            </TooltipTrigger>
            <TooltipContent
              side="bottom"
              title={t("partyWiseItemRateApplied")}
            />
          </Tooltip>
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

  const parts = new Intl.NumberFormat(
    country.intlCodeForNumberFormat,
  ).formatToParts(123.23);

  const decimalSeparator = parts.find((part) => {
    if (part.type === "decimal") {
      return part.value;
    }
  })!.value;

  const regex = new RegExp(`[^\\d\\${decimalSeparator}]`, "g");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    let input = e.target.value;

    input = input.replace(regex, "");

    const parts = input.split(decimalSeparator);

    let output = "";

    if (parts[0].length > country.amountLength) {
      parts[0] = parts[0].substring(0, country.amountLength);
    }

    if (parts.length > 1 && parts[1].length > decimalPlace) {
      parts[1] = parts[1].substring(0, decimalPlace);
    }

    output =
      parts.length > 1 ? parts[0] + decimalSeparator + parts[1] : parts[0];
    onChange(output.replace(decimalSeparator, "."));
  };

  const handleChangeDiscountPercent = (
    e: React.ChangeEvent<HTMLInputElement>,
  ) => {
    let input = e.target.value;

    input = input.replace(regex, "");

    const parts = input.split(decimalSeparator);

    let output = "";

    if (parts[0].length > country.amountLength) {
      parts[0] = parts[0].substring(0, 3);
    }

    if (parts.length > 1 && parts[1].length > decimalPlace) {
      parts[1] = parts[1].substring(0, decimalPlace);
    }

    output =
      parts.length > 1 ? parts[0] + decimalSeparator + parts[1] : parts[0];
    onChange(output.replace(decimalSeparator, "."));
  };
  const { preferences } = useUserStore();

  const isCurrencyPositionStart =
    preferences.currencyPosition.toLowerCase() === CurrencyPositionEnum.start;
  const { t } = useTranslation();
  const translatedCurrencyCode = t(preferences.currency.translation || "npr");

  const startIcon = isCurrencyPositionStart ? translatedCurrencyCode : null;

  const removeTrailingDot = translatedCurrencyCode.includes(".")
    ? translatedCurrencyCode.slice(0, translatedCurrencyCode.length - 1)
    : translatedCurrencyCode;

  const endIcon = isCurrencyPositionStart ? null : removeTrailingDot;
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
        <div className="relative">
          <span className="absolute left-3 inset-y-0 flex items-center">
            {startIcon}
          </span>
          <input
            className={cn(
              "p-3 w-[9rem] h-full rounded-none outline-none bg-background hover:bg-secondary focus:ring-focus focus:ring-1 [&::-webkit-outer-spin-button]:appearance-none [&::-webkit-inner-spin-button]:appearance-none",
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
function PercentIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="10"
      height="12"
      fill="none"
      viewBox="0 0 10 12"
    >
      <path
        fill="#211F26"
        d="M7.872.836h1.33L1.95 11.168H.62L7.872.836zM.158 3.468c0-1.358.896-2.422 2.016-2.422S4.19 2.11 4.19 3.468c0 1.344-.896 2.408-2.016 2.408S.158 4.812.158 3.468zm1.064 0c0 .826.364 1.344.952 1.344s.966-.518.966-1.344c0-.826-.378-1.358-.966-1.358s-.952.532-.952 1.358zm4.34 5.11c0-1.344.896-2.408 2.016-2.408s2.016 1.064 2.016 2.408C9.594 9.936 8.698 11 7.578 11S5.562 9.936 5.562 8.578zm1.064 0c0 .826.364 1.358.952 1.358s.966-.532.966-1.358c0-.826-.378-1.344-.966-1.344s-.952.518-.952 1.344z"
      ></path>
    </svg>
  );
}
export { InvoiceTableRow };
