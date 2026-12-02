import { zodResolver } from "@hookform/resolvers/zod";
import { formatISO } from "date-fns";
import { useRouter } from "next/router";
import { Fragment, useEffect, useRef, useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { useShallow } from "zustand/react/shallow";

import {
  AlertCircleIcon,
  MinusIcon,
  PlusIcon,
  TrashFillIcon,
  WarningIcon,
} from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { IconButton } from "@/components/ui/icon-button";
import { DatePicker, Input, PositiveDecimalInput } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectItemWithTruncatedText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Textarea } from "@/components/ui/text-area";
import { BodyMd } from "@/components/ui/typography";

import { IncomeExpenseCategorySelect as IncomeExpenseCategorySelectBase } from "@/components/income-expense-category-select";
import { InputWithCurrencyPrefix as InputWithCurrencyPrefixBase } from "@/components/input-with-currency-prefix";
import { MultiImageUploadWithDeletedImagesId } from "@/components/multi-image-upload";
import { PartiesCombobox as PartiesComboboxBase } from "@/components/parties-combobox";
import { PaymentSelect as PaymentSelectBase } from "@/components/payment-select";
import { PrefixAndSerialInput as PrefixAndSerialInputBase } from "@/components/prefix-and-serial-input";
import { AmountIndicator } from "@/components/sales/create-edit-invoice-form";

import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useToast } from "@/hooks/use-toast";
import { useUserCountry } from "@/hooks/use-user-country";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import {
  cn,
  extractImageFiles,
  extractSerialNumber,
  getConcatenatedPrefixAndSerial,
  getHiddenInvoiceNumber,
  getIsHiddenInvoiceNumber,
  findTaxRateOptionValue,
  getTaxRateName,
  isGreaterThanGivenDigits,
  parseTaxRateOptionValue,
  transformTaxOptions,
} from "@/utils";

import { useCreateOrUpdatePartyWiseExpense } from "@/features/income-expense/queries-mutations";
import {
  canExpenseItemCarryTax,
  EXPENSE_LIST_LINK,
  mapBreakdownItemToFormValue,
  mapFormValueToBreakdownItem,
  NO_EXPENSE_ITEM_TAX,
} from "./constants";
import { ExpenseItemsTable } from "./expense-items-table";
import { useExpenseSchema } from "./use-expense-schema";

const PartiesCombobox = PartiesComboboxBase as any;
const PaymentSelect = PaymentSelectBase as any;
const IncomeExpenseCategorySelect = IncomeExpenseCategorySelectBase as any;
const PrefixAndSerialInput = PrefixAndSerialInputBase as any;
const InputWithCurrencyPrefix = InputWithCurrencyPrefixBase as any;

function CreateEditExpenseForm({
  editMode = false,
  transactionDetail,
  paymentMethods = [] as any[],
  prevSerialNumber = null as any,
}) {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  const userCountry = useUserCountry();
  const currencyFormatter = useCurrencyPositionFormatter();

  const expenseDetails = transactionDetail?.details;
  const detailsMeta = expenseDetails?.meta;
  const breakdownItems = detailsMeta?.income_expense_title_breakdown ?? [];

  const metaDetails = detailsMeta?.details ?? {};

  const additionalCharges =
    metaDetails.additional_charges ?? detailsMeta?.additional_charges ?? [];

  const detailDiscountAmount =
    Number(metaDetails.discount_amount ?? expenseDetails?.discount_amount) || 0;

  const detailTaxPercent =
    "tax_percent" in metaDetails
      ? metaDetails.tax_percent
      : (expenseDetails?.tax_percent ?? null);

  const detailRoundOff =
    Number(metaDetails.round_off ?? expenseDetails?.round_off) || 0;

  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);
  const [isManualNumber, setIsManualNumber] = useState(
    editMode && transactionDetail?.manual_number ? true : false,
  );
  const [showDiscount, setShowDiscount] = useState(detailDiscountAmount > 0);
  const [showTax, setShowTax] = useState(
    detailTaxPercent !== null && detailTaxPercent !== undefined,
  );
  const [showRoundoff, setShowRoundoff] = useState(detailRoundOff !== 0);
  const [isAddRoundOff, setIsAddRoundOff] = useState(
    detailRoundOff < 0 ? false : true,
  );
  const [paidChecked, setPaidChecked] = useState(
    editMode && transactionDetail?.party
      ? Number(transactionDetail?.total_amount) ===
          Number(transactionDetail?.used_amount)
      : false,
  );
  const [isDiscountAmountFocused, setIsDiscountAmountFocused] = useState(false);
  const [chargeTitleFocus, setChargeTitleFocus] = useState(false);

  const discountPercentRef = useRef<HTMLInputElement | null>(null);
  const taxSelectRef = useRef<HTMLButtonElement | null>(null);
  const roundOffRef = useRef<HTMLInputElement | null>(null);
  const prevItemsCountRef = useRef(breakdownItems.length);
  const isTotalAmountAutoComputedRef = useRef(breakdownItems.length > 0);

  const itemWiseTax = useItemWiseTaxEnabled();

  const { taxRate, transactionSettings } = useBusinessStore(
    useShallow((state) => ({
      taxRate: state.settings.taxRate,
      transactionSettings: {
        enableAdditionalCharges:
          state.settings.transactionSettings.enableAdditionalCharges,
        enableRoundOff: state.settings.transactionSettings.enableRoundOff,
      },
    })),
  );

  const expenseSchema = useExpenseSchema({ isManualNumber });

  const isInitialManualNumber = editMode
    ? getIsHiddenInvoiceNumber(transactionDetail?.number)
    : false;

  const defaultNumber =
    editMode && !isInitialManualNumber
      ? extractSerialNumber(transactionDetail?.number)
      : prevSerialNumber;

  const isPermissionViewParty = useStaffPermissionCheck(
    `view_${transactionDetail?.party_details?.party_type}`,
  );

  const defaultParty = transactionDetail?.party
    ? {
        idx: transactionDetail?.party,
        name: transactionDetail?.party_details?.name,
        balance: isPermissionViewParty
          ? transactionDetail?.party_details?.balance
          : null,
      }
    : "";

  const defaultItems = breakdownItems.map(mapBreakdownItemToFormValue);

  const defaultSubtotal = defaultItems.reduce(
    (total, item) => total + Number(item.amount || 0),
    0,
  );

  const discountPercentFromDetail =
    defaultSubtotal > 0 ? (detailDiscountAmount / defaultSubtotal) * 100 : 0;

  const defaultValues = {
    number: defaultNumber,
    manualNumber: (editMode && transactionDetail?.manual_number) || "",
    date: transactionDetail?.date
      ? new Date(transactionDetail?.date)
      : new Date(),
    category: transactionDetail?.category
      ? {
          idx: transactionDetail?.category,
          name: transactionDetail?.category_name,
          type: "expense",
        }
      : "",
    party: defaultParty,
    expenseItems: defaultItems,
    discount: {
      discountPercent: detailDiscountAmount
        ? Number(discountPercentFromDetail.toFixed(2))
        : "",
      discountAmount: detailDiscountAmount || "",
    },
    tax: {
      taxPercent:
        detailTaxPercent === null || detailTaxPercent === undefined
          ? "None"
          : String(detailTaxPercent),
      // the name the bill-level tax was saved with picks its rate among rates
      // at the same percent; one saved without it shows as the first rate
      taxName: detailsMeta?.taxation?.name ?? "",
      taxAmount: "",
    },
    charges:
      additionalCharges?.map((c) => ({
        title: c.title,
        charge: Number(c.charge),
      })) || [],
    roundOff: Math.abs(detailRoundOff) || "",
    totalAmount: Number(transactionDetail?.total_amount) || "",
    paidAmount: Number(transactionDetail?.used_amount) || "",
    paymentMethod: transactionDetail?.from_account || paymentMethods[0]?.idx,
    note: transactionDetail?.note || "",
    imageData: {
      images: transactionDetail?.images ?? [],
      deletedImagesId: [],
    },
  };

  const form = useForm<Record<string, any>>({
    resolver: zodResolver(expenseSchema),
    defaultValues: defaultValues,
  });

  const { setValue, clearErrors, getValues } = form;

  const {
    fields: chargeFields,
    append: appendCharge,
    remove: removeCharge,
  } = useFieldArray({
    name: "charges",
    control: form.control,
  });

  const expenseItems = form.watch("expenseItems");
  const watchParty = form.watch("party");
  const watchTotalAmount = form.watch("totalAmount");
  const watchPaidAmount = form.watch("paidAmount");

  const hasParty = Boolean(watchParty?.idx);

  const subtotal = expenseItems?.reduce(
    (total, curr) => total + Number(curr.amount || 0),
    0,
  );

  const discountPercent = form.watch("discount").discountPercent || 0;
  const discountAmount = Number(form.watch("discount").discountAmount) || 0;
  const taxPercent = form.watch("tax").taxPercent;

  // taxing the items and the whole expense at once double counts the tax,
  // but it is only ever a warning, like the invoice form, the expense still
  // saves
  const showBothTaxLevelsWarning =
    taxPercent !== NO_EXPENSE_ITEM_TAX &&
    !!expenseItems?.some(
      (item) =>
        canExpenseItemCarryTax(item, itemWiseTax) &&
        item?.taxPercent &&
        item.taxPercent !== NO_EXPENSE_ITEM_TAX,
    );
  const roundOffValue = form.watch("roundOff");
  const charges = form
    .watch("charges")
    ?.reduce((total, curr) => total + Number(curr.charge || 0), 0);

  const hasCompleteExpenseItem = expenseItems.some(
    (item) => Number(item.quantity) > 0 && Number(item.rate) > 0,
  );
  const hasAnyItemQuantityOrRate = expenseItems.some(
    (item) => Number(item.quantity) > 0 || Number(item.rate) > 0,
  );

  const isTotalAmountDisabled =
    expenseItems.length > 0 && hasAnyItemQuantityOrRate;

  const showAdditionalDetails = hasAnyItemQuantityOrRate;

  const showPaidAmount = hasParty && expenseItems.length > 0;
  const prevShowPaidAmountRef = useRef(showPaidAmount);

  const balanceDue = Number(watchTotalAmount) - Number(watchPaidAmount);

  function clearAdditionalDetails({ keepDiscountPercent = false } = {}) {
    const currentDiscountPercent = getValues("discount.discountPercent");

    if (keepDiscountPercent && currentDiscountPercent) {
      setShowDiscount(true);
      setIsDiscountAmountFocused(false);
      setValue("discount", {
        discountPercent: currentDiscountPercent,
        discountAmount: "",
      });
    } else {
      setShowDiscount(false);
      setValue("discount", { discountPercent: "", discountAmount: "" });
    }

    setShowTax(false);
    setValue("tax", { taxPercent: "None", taxAmount: "" });
    setValue("charges", []);
    setShowRoundoff(false);
    setIsAddRoundOff(true);
    setValue("roundOff", "");

    if (isTotalAmountAutoComputedRef.current) {
      setValue("totalAmount", "");
      isTotalAmountAutoComputedRef.current = false;
    }
  }

  useEffect(() => {
    if (hasCompleteExpenseItem) {
      const appliedDiscountAmount = isDiscountAmountFocused
        ? discountAmount
        : subtotal * (Number(discountPercent) / 100);

      if (!isDiscountAmountFocused) {
        setValue("discount", {
          discountPercent: discountPercent || "",
          discountAmount: Number(appliedDiscountAmount.toFixed(2)) || "",
        });
      }

      const discountedAmount = subtotal - appliedDiscountAmount;
      const taxAmount =
        taxPercent === "None"
          ? 0
          : discountedAmount * (Number(taxPercent) / 100);

      setValue("tax", {
        taxPercent: taxPercent,
        // which of the rates at that percent was picked
        taxName: getValues("tax")?.taxName,
        taxAmount: taxPercent === "None" ? "" : Number(taxAmount.toFixed(2)),
      });

      const signedRoundOff = !isAddRoundOff
        ? -Number(roundOffValue)
        : Number(roundOffValue);

      const total =
        subtotal - appliedDiscountAmount + taxAmount + charges + signedRoundOff;
      setValue("totalAmount", Number(Number(total).toFixed(2)));
      clearErrors("totalAmount");
      isTotalAmountAutoComputedRef.current = true;
    } else if (expenseItems.length) {
      const currentDiscount = getValues("discount");
      const currentTax = getValues("tax");

      setValue("discount", {
        ...currentDiscount,
        discountAmount: "",
      });
      setValue("tax", {
        ...currentTax,
        taxAmount: "",
      });

      if (isTotalAmountAutoComputedRef.current) {
        setValue("totalAmount", "");
        isTotalAmountAutoComputedRef.current = false;
      }
    }

    if (hasParty && paidChecked) {
      setValue("paidAmount", watchTotalAmount);
    }
  }, [
    subtotal,
    discountPercent,
    discountAmount,
    taxPercent,
    roundOffValue,
    charges,
    isAddRoundOff,
    isDiscountAmountFocused,
    hasParty,
    paidChecked,
    watchTotalAmount,
    expenseItems.length,
    hasCompleteExpenseItem,
    hasAnyItemQuantityOrRate,
    setValue,
    getValues,
    clearErrors,
  ]);

  useEffect(() => {
    if (!showAdditionalDetails && expenseItems.length) {
      clearAdditionalDetails({ keepDiscountPercent: true });
    }

    if (prevItemsCountRef.current > 0 && expenseItems.length === 0) {
      clearAdditionalDetails();
    }
    prevItemsCountRef.current = expenseItems.length;
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [showAdditionalDetails, expenseItems.length]);

  useEffect(() => {
    if (prevShowPaidAmountRef.current === showPaidAmount) {
      return;
    }
    prevShowPaidAmountRef.current = showPaidAmount;

    setPaidChecked(false);
    setValue("paidAmount", "");
  }, [showPaidAmount, setValue]);

  useEffect(() => {
    if (prevSerialNumber && !editMode) {
      setValue("number", prevSerialNumber);
    }
  }, [prevSerialNumber, setValue, editMode]);

  const createOrUpdateExpenseMutation = useCreateOrUpdatePartyWiseExpense(
    transactionDetail?.idx,
    {
      editMode,
      onSuccess: (data) => {
        if (!editMode) {
          mixpanel.trackCreateTransaction({
            type: data.type,
            note: data.note,
            party: data.party,
            partyType: data.party_details?.party_type,
            status: undefined,
            mode: data.from_account,
            category: data.category,
            amount: Number(data.total_amount),
            items: expenseItems?.length > 0,
            itemsCount: expenseItems?.length,
            discount: data.details?.discount_amount,
            tax: data.details?.tax_percent,
            additionalCosts: data.details?.meta?.additional_charges?.length > 0,
            roundOff: data.details?.round_off,
            dueDate: undefined,
            images: data.images?.length > 0,
            saveAndAddNew: saveAndAddNewMode,
          });
        }

        toast({
          intent: "successOutline",
          title: t(`expense${editMode ? "Updated" : "Added"}Successfully`),
        });

        if (saveAndAddNewMode) {
          setSaveAndAddNewMode(false);
          form.reset(defaultValues);
          setPaidChecked(true);
          isTotalAmountAutoComputedRef.current = true;
          clearAdditionalDetails();
        } else if (router.query.partyId) {
          router.push(`/parties/${router.query.partyId}`);
        } else {
          router.push(EXPENSE_LIST_LINK);
        }
      },
      onError: ({ response }) => {
        const errorObj = response?.data?.detail;
        const errorMessage =
          errorObj?.total_amount?.[0] ??
          errorObj?.number?.[0] ??
          errorObj?.note?.[0] ??
          (typeof errorObj === "string" ? errorObj : null);

        toast({
          intent: "destructiveOutline",
          title: errorMessage || t("somethingWentWrong"),
        });
      },
    },
  );

  function onSubmit(data) {
    const filledItems = data.expenseItems.filter(
      (item) => item.name || item.quantity || item.rate,
    );

    const hasItemError = filledItems.some(
      (item) => !item.name || !Number(item.quantity) || !Number(item.rate),
    );

    if (hasItemError) {
      toast({
        intent: "destructiveOutline",
        title: t("pleaseFillExpenseItemDetails"),
      });
      return;
    }

    let isChargeError = false;
    const filledCharges = data.charges.filter((charge) => {
      if (charge.title.trim() || charge.charge) {
        if (!charge.title.trim() || !Number(charge.charge)) {
          isChargeError = true;
        }
        return true;
      }
      return false;
    });

    if (isChargeError) {
      toast({
        intent: "destructiveOutline",
        title: t("plzEnterAdditionalChargeDetail"),
      });
      return;
    }

    if (isGreaterThanGivenDigits(data.totalAmount)) {
      toast({
        intent: "destructiveOutline",
        title: t("totalAmountMustBeLessThanDigitsFill", {
          digits: userCountry.amountLength,
        }),
      });
      return;
    }

    const paidAmount = showPaidAmount
      ? paidChecked
        ? Number(data.totalAmount)
        : Number(data.paidAmount) || 0
      : Number(data.totalAmount);

    if (paidAmount > Number(data.totalAmount)) {
      toast({ intent: "destructiveOutline", title: t("pleaseEnterValidAmt") });
      return;
    }

    const concatenatedSerialNumber = isManualNumber
      ? getHiddenInvoiceNumber()
      : getConcatenatedPrefixAndSerial(data.number);

    const formData = new FormData();

    formData.append("number", concatenatedSerialNumber);
    formData.append("manual_number", data.manualNumber);
    formData.append("date", formatISO(new Date(data.date)));
    formData.append("type", "expense");
    formData.append("category", data.category.idx);
    formData.append("party", data.party?.idx ?? "");
    formData.append("total_amount", data.totalAmount);
    formData.append("used_amount", String(paidAmount));
    formData.append("note", data.note);
    formData.append("from_account", data.paymentMethod);

    const hasItems = filledItems.length > 0;

    if (hasItems) {
      formData.append("billing_total", Number(subtotal).toFixed(2));
      formData.append(
        "meta",
        JSON.stringify({
          details: {
            tax_percent:
              data.tax.taxPercent === "None" ? null : data.tax.taxPercent,
            discount_amount: data.discount.discountAmount || 0,
            round_off: isAddRoundOff ? data.roundOff : -data.roundOff,
            additional_charges: filledCharges,
          },
          // the bill-level tax rate picked; one with no name picked takes the
          // first rate at its percent
          taxation:
            data.tax.taxPercent === "None"
              ? null
              : {
                  name:
                    data.tax.taxName ||
                    getTaxRateName(taxRate, data.tax.taxPercent),
                  rate: Number(data.tax.taxPercent),
                },
          income_expense_title_breakdown: filledItems.map((item) =>
            mapFormValueToBreakdownItem(item, taxRate, itemWiseTax),
          ),
        }),
      );
    } else {
      formData.append("meta", "{}");
    }

    const {
      imageData: { images, deletedImagesId },
    } = data;

    const onlyImageFiles = extractImageFiles(images);

    for (const image of onlyImageFiles) {
      formData.append("images", image);
    }

    if (deletedImagesId.length > 0) {
      deletedImagesId.forEach((deletedImageId) => {
        formData.append("deleted_images", deletedImageId);
      });
    }

    createOrUpdateExpenseMutation.mutate(formData);
  }

  const isPermissionEditIncomeExpense = useStaffPermissionCheck(
    "edit_income_expense",
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <section className="p-8 bg-background rounded-5">
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex flex-wrap gap-6">
              <FormField
                control={form.control}
                name="category"
                render={({ field }) => (
                  <FormItem className="w-full sm:w-[220px]">
                    <FormLabel>{t("expenseCategory")}</FormLabel>
                    <IncomeExpenseCategorySelect
                      {...field}
                      type="expense"
                      autoFocus={!editMode}
                      placeholder="searchForCategory"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="party"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem className="w-full sm:w-[220px]">
                    <div className="flex items-center justify-between">
                      <FormLabel>
                        {t("selectParty")} ({t("optional", "Optional")})
                      </FormLabel>
                      {typeof value?.balance === "number" &&
                        !isNaN(value?.balance) && (
                          <AmountIndicator value={value?.balance} />
                        )}
                    </div>
                    <PartiesCombobox
                      type="expense"
                      value={value}
                      onChange={(partyValue) => {
                        setValue("paidAmount", "");
                        setPaidChecked(false);
                        onChange(partyValue);
                      }}
                      contentClassname="min-w-[400px]"
                      placeholder="searchForParty"
                      {...rest}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full sm:w-[460px]">
              <FormField
                control={form.control}
                name="manualNumber"
                render={({ field }) => (
                  <FormItem className={!isManualNumber ? "hidden" : ""}>
                    <div className="flex items-center justify-between">
                      <FormLabel>{t("expenseNo")}.</FormLabel>
                      <Button
                        size="2"
                        intent={"plain" as any}
                        className="h-auto p-0"
                        onClick={() => {
                          setIsManualNumber(false);
                          setValue("manualNumber", "");
                          setValue("number", defaultNumber);
                          form.clearErrors("number");
                        }}
                      >
                        {t("autoGenerate")}
                      </Button>
                    </div>
                    <FormControl>
                      <Input maxLength={25} {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="number"
                render={({ field }) => (
                  <FormItem className={isManualNumber ? "hidden" : ""}>
                    <div className="flex items-center justify-between">
                      <FormLabel>{t("expenseNo")}.</FormLabel>
                      <Button
                        size="2"
                        intent={"plain" as any}
                        className="h-auto p-0"
                        onClick={() => {
                          setIsManualNumber(true);
                          form.clearErrors("number");
                        }}
                      >
                        {t("manual")}
                      </Button>
                    </div>
                    <FormControl>
                      <PrefixAndSerialInput
                        {...field}
                        type="expense"
                        showSelect={false}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("date")}</FormLabel>
                    <DatePicker date={field.value} setDate={field.onChange} />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <hr className="my-8 text-surface" />
          <div className="mb-8">
            <ExpenseItemsTable
              form={form}
              taxRate={taxRate}
              editMode={editMode}
            />
          </div>
          <div className="flex flex-wrap items-start justify-between gap-6">
            <div className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="note"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("notesOrRemarks")}</FormLabel>
                    <FormControl>
                      <Textarea
                        className="w-full sm:w-[400px]"
                        rows={3}
                        placeholder={`${t("enterNoteOrDescription")}...`}
                        maxLength={500}
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="imageData"
                render={({ field: { value, onChange } }) => (
                  <FormItem className="w-fit">
                    <FormLabel>{t("attachImages")}</FormLabel>
                    <MultiImageUploadWithDeletedImagesId
                      imageCount={3}
                      value={value}
                      onChange={onChange}
                      onOpen={undefined}
                      onClose={undefined}
                    />
                  </FormItem>
                )}
              />
            </div>
            <ul className="w-[450px] flex flex-col gap-4">
              {showAdditionalDetails && (
                <Fragment>
                  {showDiscount && (
                    <li>
                      <FormField
                        control={form.control}
                        name="discount"
                        render={({ field: { value, onChange } }) => (
                          <FormItem className="flex-row items-center justify-between gap-x-4">
                            <FormLabel className="flex-shrink-0 font-normal text-16">
                              {t("discount")}
                            </FormLabel>
                            <div className="flex items-center gap-2">
                              <FormControl>
                                <PositiveDecimalInput
                                  className="w-[100px] pr-7"
                                  endIcon="%"
                                  ref={discountPercentRef}
                                  value={value.discountPercent}
                                  onChange={(percentValue) => {
                                    setIsDiscountAmountFocused(false);
                                    const discountValue =
                                      Number(percentValue) <= 100
                                        ? percentValue
                                        : 100;

                                    onChange({
                                      discountAmount:
                                        Number(
                                          (
                                            subtotal *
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
                                  className="w-[130px]"
                                  value={value.discountAmount}
                                  onChange={(amountValue) => {
                                    setIsDiscountAmountFocused(true);
                                    if (!subtotal) return;

                                    let discountPercentValue = amountValue
                                      ? Number(
                                          (
                                            (amountValue / subtotal) *
                                            100
                                          ).toFixed(2),
                                        )
                                      : "";
                                    if (Number(discountPercentValue) >= 100) {
                                      discountPercentValue = 100;
                                      amountValue = subtotal;
                                    }
                                    onChange({
                                      discountPercent: discountPercentValue,
                                      discountAmount: amountValue,
                                    });
                                  }}
                                />
                              </FormControl>
                              <IconButton
                                onClick={() => {
                                  setShowDiscount(false);
                                  setValue("discount", {
                                    discountPercent: "",
                                    discountAmount: "",
                                  });
                                }}
                                intent={"plain" as any}
                              >
                                <TrashFillIcon />
                              </IconButton>
                            </div>
                          </FormItem>
                        )}
                      />
                    </li>
                  )}
                  {showTax && (
                    <li>
                      <FormField
                        control={form.control}
                        name="tax"
                        render={({ field: { value, onChange } }) => (
                          <FormItem className="flex-row items-center justify-between gap-x-4">
                            <FormLabel className="flex-shrink-0 font-normal text-16">
                              {t("tax")}
                            </FormLabel>
                            <div className="flex items-center gap-2">
                              <FormControl>
                                <Select
                                  // rates can repeat while names are unique,
                                  // so the option is picked by both; the tax
                                  // is saved as a bare percent, so an edited
                                  // one shows as the first rate at its percent
                                  value={
                                    value.taxPercent === "None"
                                      ? value.taxPercent
                                      : (findTaxRateOptionValue(
                                          taxRate,
                                          value.taxPercent,
                                          value.taxName,
                                        ) ?? value.taxPercent)
                                  }
                                  onValueChange={(selectedValue) => {
                                    const { taxPercent, taxName } =
                                      parseTaxRateOptionValue(selectedValue);
                                    onChange({
                                      ...value,
                                      taxPercent,
                                      taxName,
                                    });
                                  }}
                                >
                                  <FormControl>
                                    <SelectTrigger
                                      size="2"
                                      ref={taxSelectRef}
                                      intent="transparent"
                                      // capped so a long rate name truncates
                                      className="flex-shrink-0 max-w-48"
                                      title={
                                        getTaxRateName(
                                          taxRate,
                                          value.taxPercent,
                                          value.taxName,
                                        ) || undefined
                                      }
                                    >
                                      <SelectValue
                                        placeholder={t("selectTax")}
                                      />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent
                                    sameAsTriggerWidth={false}
                                    occupyAvailableHeight={false}
                                    className="max-w-64"
                                  >
                                    {transformTaxOptions(taxRate).map(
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
                              </FormControl>
                              <FormControl>
                                <InputWithCurrencyPrefix
                                  className="w-[130px]"
                                  disabled={true}
                                  value={value.taxAmount}
                                />
                              </FormControl>
                              <IconButton
                                onClick={() => {
                                  setShowTax(false);
                                  setValue("tax", {
                                    taxPercent: "None",
                                    taxAmount: "",
                                  });
                                }}
                                intent={"plain" as any}
                              >
                                <TrashFillIcon />
                              </IconButton>
                            </div>
                          </FormItem>
                        )}
                      />
                    </li>
                  )}
                  {showBothTaxLevelsWarning && (
                    <li>
                      <div
                        role="alert"
                        className="flex items-start gap-2 p-3 rounded-4 bg-surface-orange text-14 text-orange-hover"
                      >
                        <span aria-hidden className="flex-shrink-0">
                          <WarningIcon />
                        </span>
                        <span>{t("bothTaxLevelsAppliedWarning")}</span>
                      </div>
                    </li>
                  )}
                  {chargeFields.length > 0 && (
                    <ul className="flex flex-col gap-4">
                      {chargeFields.map((field, index) => (
                        <li key={field.id}>
                          <FormField
                            control={form.control}
                            name={`charges.${index}`}
                            render={({ field: { value, onChange } }) => (
                              <FormItem>
                                <FormControl>
                                  <div className="flex items-center gap-2">
                                    <Input
                                      className="flex-grow"
                                      value={value.title}
                                      autoFocus={chargeTitleFocus}
                                      maxLength={100}
                                      onChange={(event) =>
                                        onChange({
                                          ...value,
                                          title: event.target.value,
                                        })
                                      }
                                      placeholder="enterChargeName"
                                    />
                                    <div className="w-[130px] flex-shrink-0">
                                      <InputWithCurrencyPrefix
                                        value={value.charge}
                                        onChange={(amountValue) => {
                                          onChange({
                                            ...value,
                                            charge: amountValue,
                                          });
                                        }}
                                      />
                                    </div>
                                    <IconButton
                                      onClick={() => removeCharge(index)}
                                      intent={"plain" as any}
                                    >
                                      <TrashFillIcon />
                                    </IconButton>
                                  </div>
                                </FormControl>
                              </FormItem>
                            )}
                          />
                        </li>
                      ))}
                    </ul>
                  )}
                  {showRoundoff && (
                    <li>
                      <FormField
                        control={form.control}
                        name="roundOff"
                        render={({ field }) => {
                          function calculatedTotal() {
                            const appliedDiscountAmount =
                              Number(discountPercent) >= 100
                                ? 0
                                : subtotal * (Number(discountPercent) / 100);
                            const discountedAmount =
                              subtotal - appliedDiscountAmount;
                            const taxAmount =
                              taxPercent === "None"
                                ? 0
                                : discountedAmount * (Number(taxPercent) / 100);

                            return (
                              subtotal -
                              appliedDiscountAmount +
                              taxAmount +
                              charges
                            );
                          }
                          return (
                            <FormItem className="flex-row items-center justify-between gap-x-4">
                              <FormLabel className="flex-shrink-0 font-normal text-16">
                                {t("roundOff")}
                              </FormLabel>
                              <div className="flex items-center gap-2">
                                <IconButton
                                  intent={
                                    !isAddRoundOff
                                      ? "neutralOutline"
                                      : "primary"
                                  }
                                  onClick={() => setIsAddRoundOff(true)}
                                >
                                  <PlusIcon />
                                </IconButton>
                                <IconButton
                                  onClick={() => {
                                    setIsAddRoundOff(false);
                                    if (
                                      Number(field.value) > calculatedTotal()
                                    ) {
                                      field.onChange(calculatedTotal());
                                    }
                                  }}
                                  intent={
                                    isAddRoundOff ? "neutralOutline" : "primary"
                                  }
                                >
                                  <MinusIcon />
                                </IconButton>
                                <FormControl>
                                  <InputWithCurrencyPrefix
                                    className="w-[130px]"
                                    value={field.value}
                                    ref={roundOffRef}
                                    onChange={(value) => {
                                      if (
                                        !isAddRoundOff &&
                                        Number(value) > calculatedTotal()
                                      ) {
                                        field.onChange(calculatedTotal());
                                      } else {
                                        field.onChange(value);
                                      }
                                    }}
                                  />
                                </FormControl>
                                <IconButton
                                  onClick={() => {
                                    setShowRoundoff(false);
                                    setValue("roundOff", "");
                                  }}
                                  intent={"plain" as any}
                                >
                                  <TrashFillIcon />
                                </IconButton>
                              </div>
                            </FormItem>
                          );
                        }}
                      />
                    </li>
                  )}
                  <li className="flex flex-wrap gap-y-6 gap-x-8">
                    {!showDiscount && (
                      <Button
                        iconStart={PlusIcon}
                        onClick={() => {
                          setShowDiscount(true);
                          setTimeout(() => {
                            discountPercentRef.current?.focus();
                          }, 0);
                        }}
                        className="flex-shrink-0 p-0"
                        intent={"plain" as any}
                      >
                        {t("addDiscount")}
                      </Button>
                    )}
                    {!showTax && (
                      <Button
                        onClick={() => {
                          setShowTax(true);
                          setValue(
                            "tax.taxPercent",
                            userCountry.defaultTaxRate,
                          );
                          setTimeout(() => {
                            taxSelectRef.current?.focus();
                          }, 0);
                        }}
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent={"plain" as any}
                      >
                        {t("addTax")}
                      </Button>
                    )}
                    {transactionSettings.enableAdditionalCharges && (
                      <Button
                        onClick={() => {
                          appendCharge({ title: "", charge: "" });
                          setChargeTitleFocus(true);
                        }}
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent={"plain" as any}
                      >
                        {t(
                          chargeFields.length > 0
                            ? "addMoreCharges"
                            : "addCharges",
                        )}
                      </Button>
                    )}
                    {!showRoundoff && transactionSettings.enableRoundOff && (
                      <Button
                        onClick={() => {
                          setShowRoundoff(true);
                          setTimeout(() => {
                            roundOffRef.current?.focus();
                          }, 0);
                        }}
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent={"plain" as any}
                      >
                        {t("roundOff")}
                      </Button>
                    )}
                  </li>
                  <hr className="my-3 border-soft"></hr>
                </Fragment>
              )}
              <li>
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem className="flex-row items-center justify-between gap-x-4">
                      <FormLabel className="flex-shrink-0 text-16">
                        {t("totalAmount")}
                      </FormLabel>
                      <div className="max-w-[250px] w-full relative flex flex-col gap-1">
                        <FormControl>
                          <InputWithCurrencyPrefix
                            disabled={isTotalAmountDisabled}
                            autoComplete="off"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
              </li>
              {showPaidAmount && (
                <Fragment>
                  <li>
                    <FormField
                      control={form.control}
                      name="paidAmount"
                      render={({ field }) => (
                        <FormItem className="flex-row items-center justify-between gap-x-4">
                          <Label className="flex items-center flex-shrink-0 font-normal text-16 gap-x-2">
                            <Checkbox
                              className="!border-[var(--neutral-alpha-8)]"
                              checked={paidChecked}
                              onCheckedChange={(checked) => {
                                setPaidChecked(Boolean(checked));
                                if (!checked) {
                                  field.onChange("");
                                }
                              }}
                            />
                            {t("paidAmount")}
                          </Label>
                          <FormControl>
                            <FormItem className="max-w-[250px] w-full">
                              <InputWithCurrencyPrefix
                                disabled={paidChecked}
                                autoComplete="off"
                                {...field}
                              />
                            </FormItem>
                          </FormControl>
                        </FormItem>
                      )}
                    />
                  </li>
                  {!paidChecked && watchPaidAmount > 0 && (
                    <>
                      {balanceDue > 0 && (
                        <li className="flex justify-between p-3 bg-surface-secondary rounded-4">
                          <BodyMd className="text-secondary-hover">
                            {t("balanceDue")}:
                          </BodyMd>
                          <BodyMd className="font-medium text-secondary-hover">
                            {currencyFormatter(Math.abs(balanceDue))}
                          </BodyMd>
                        </li>
                      )}
                      {balanceDue < 0 && (
                        <li className="flex flex-col gap-4">
                          <BodyMd className="flex items-center gap-2 text-error">
                            <span className="text-icon-error">
                              <AlertCircleIcon />
                            </span>
                            <span className="text-error">
                              {t("amountTypeCannotBeGreaterThanTotalAmount", {
                                amountType: t("paid"),
                              })}
                            </span>
                          </BodyMd>
                          <div className="flex justify-between p-3 bg-surface-primary rounded-4">
                            <BodyMd className="text-primary-hover">
                              {t("changeAmount")}:
                            </BodyMd>
                            <BodyMd className="font-medium text-primary-hover">
                              {currencyFormatter(Math.abs(balanceDue))}
                            </BodyMd>
                          </div>
                        </li>
                      )}
                    </>
                  )}
                </Fragment>
              )}
              <li>
                <FormField
                  control={form.control}
                  name="paymentMethod"
                  render={({ field }) => (
                    <FormItem className="flex-row items-center justify-between gap-x-4">
                      <FormLabel className="flex-shrink-0 font-normal text-16">
                        {t("paymentMode")}
                      </FormLabel>
                      <div className="max-w-[250px] w-full relative flex flex-col gap-1">
                        <FormControl>
                          <PaymentSelect
                            value={field.value}
                            onChange={(value) => field.onChange(value)}
                            options={paymentMethods}
                          />
                        </FormControl>
                        <FormMessage />
                      </div>
                    </FormItem>
                  )}
                />
              </li>
            </ul>
          </div>
        </section>
        <div
          className={cn(
            "flex justify-end gap-3 mt-8",
            editMode && "justify-end",
          )}
        >
          {(isPermissionEditIncomeExpense || !editMode) && (
            <ButtonWithLoader
              disabledAndLoading={
                !saveAndAddNewMode && createOrUpdateExpenseMutation.isPending
              }
              onClick={() => setSaveAndAddNewMode(false)}
              intent="primary"
              type="submit"
            >
              {t(editMode ? "updateFill" : "saveFill", {
                text: t("expense"),
              })}
            </ButtonWithLoader>
          )}
          {!editMode && (
            <ButtonWithLoader
              disabledAndLoading={
                saveAndAddNewMode && createOrUpdateExpenseMutation.isPending
              }
              className="-order-1"
              intent="outline"
              onClick={() => setSaveAndAddNewMode(true)}
              type="submit"
            >
              {t("saveAndNew")}
            </ButtonWithLoader>
          )}
        </div>
      </form>
    </Form>
  );
}

export { CreateEditExpenseForm };
