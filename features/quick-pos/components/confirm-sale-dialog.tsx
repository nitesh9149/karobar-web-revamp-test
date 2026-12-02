import { InputWithCurrencyPrefix as InputWithCurrencyPrefixBase } from "@/components/input-with-currency-prefix";
import { MultiImageUploadWithDeletedImagesId as MultiImageUploadWithDeletedImagesIdBase } from "@/components/multi-image-upload";
import { PartiesCombobox as PartiesComboboxBase } from "@/components/parties-combobox";
import { PaymentSelect as PaymentSelectBase } from "@/components/payment-select";
import { PrefixAndSerialInput as PrefixAndSerialInputBase } from "@/components/prefix-and-serial-input";
import dynamic from "next/dynamic";
import {
  AmountIndicator,
  INVOICE_TYPE_MESSAGE_TITLE,
  INVOICE_TYPE_NUMBER,
  INVOICE_TYPE_TITLE_CASH,
} from "@/components/sales/create-edit-invoice-form";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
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
  FormSeparator,
} from "@/components/ui/form";
import { DatePicker, Input } from "@/components/ui/input";
import { useIsTransactionDateLocked } from "@/hooks/use-staff-permission-check";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/text-area";
import { BodyMd } from "@/components/ui/typography";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { useSerialNumbers } from "@/features/transaction/queries-mutations";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useIncrementSerialNumber } from "@/hooks/use-increment-serial-number";
import { useToast } from "@/hooks/use-toast";
import { useItemWiseTaxEnabled } from "@/hooks/use-item-wise-tax-enabled";
import { useTranslation } from "@/lib/next-i18next";
import { useCreateOrUpdateSales } from "@/query-mutations/sales";
import { useBusinessStore } from "@/stores/business";
import {
  extractImageFiles,
  getConcatenatedPrefixAndSerial,
  getHiddenInvoiceNumber,
  isGreaterThanGivenDigits,
} from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { formatISO } from "date-fns";
import { useRouter } from "next/router";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useShallow } from "zustand/react/shallow";
import {
  getFirstErrorMessage,
  toItemTaxationMeta,
} from "@/components/sales/invoice-form-utils";
import { getTaxRateName, hasQuickPosItemTax } from "../billing-item-utils";

// Lazily loaded: ReceiptPrinter pulls in jsprintmanager (~280 KB), only needed on print.
const ThermalPrinterButton: any = dynamic(
  () => import("@/components/ReceiptPrinter"),
  { ssr: false },
);

const InputWithCurrencyPrefix: any = InputWithCurrencyPrefixBase;
const MultiImageUploadWithDeletedImagesId: any =
  MultiImageUploadWithDeletedImagesIdBase;
const PartiesCombobox: any = PartiesComboboxBase;
const PaymentSelect: any = PaymentSelectBase;
const PrefixAndSerialInput: any = PrefixAndSerialInputBase;

const ConfirmSaleDialog = ({
  children,
  form,
  subtotal,
  totalAmount,
  remove,
  defaultValues,
  open,
  setOpen,
}) => {
  const { data: serialNumbers } = useSerialNumbers();

  const prevSerialNumber = useIncrementSerialNumber({
    data: serialNumbers,
    type: "sale",
  });

  const { data: paymentMethods } = usePaymentAccounts();
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title="confirmSale"
        className="max-w-[600px]"
        onOpenAutoFocus={(event) => {
          event.preventDefault();
        }}
      >
        <div>
          <ConfirmSaleForm
            serialNumbers={serialNumbers}
            paymentMethods={paymentMethods}
            prevSerialNumber={prevSerialNumber}
            invoiceForm={form.watch()}
            subtotal={subtotal}
            totalAmount={totalAmount}
            onSuccess={() => {
              setOpen(false);
              remove();
              form.reset(defaultValues);
            }}
          />
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};

const ConfirmSaleForm = ({
  serialNumbers,
  paymentMethods,
  prevSerialNumber,
  invoiceForm,
  subtotal,
  totalAmount,
  onSuccess,
}) => {
  const { t } = useTranslation();
  const [isManualInvoiceNumber, setIsManualInvoiceNumber] = useState(false);
  const [receiveChecked, setReceiveChecked] = useState(false);
  const [transactionDetail, setTransactionDetail] = useState();
  const [isSaveAndPrint, setIsSaveAndPrint] = useState(false);
  const isTransactionDateLocked = useIsTransactionDateLocked();

  const { business, invoiceSettings, transactionSettings, taxRate } =
    useBusinessStore(
      useShallow((state) => ({
        business: state.business,
        invoiceSettings: {
          ...state.settings.invoiceSettings,
          showRemarksOnInvoice:
            state.settings.invoiceSettings.showRemarksOnInvoice ?? true,
        },
        transactionSettings: state.settings.transactionSettings,
        taxRate: state.settings.taxRate,
      })),
    );
  const itemWiseTax = useItemWiseTaxEnabled();

  const currencyFormatter = useCurrencyPositionFormatter();

  const { toast } = useToast();

  const invoiceSchema = z
    .object({
      party: z.any().optional(),
      invoiceNumber: z
        .object({
          prefix: z.string().optional(),
          serialNumber: z.coerce.number().optional(),
        })
        .optional(),
      manualInvoiceNumber: z.string().optional(),
      date: z.coerce.date(),
      receivedAmount: z.coerce.number().optional(),
      remarks: z.string().optional(),
      paymentMethod: z.string().min(1, { message: t("paymentModeIsRequired") }),
      imageData: z.object({
        images: z.array(z.any()).optional(),
        deletedImagesId: z.array(z.any()).optional(),
      }),
    })
    .superRefine((val, ctx) => {
      if (!val.party) {
        ctx.addIssue({
          path: ["party"],
          code: z.ZodIssueCode.custom,
          message: t("partyNameIsRequired"),
        });
      }
      if (!val.invoiceNumber?.serialNumber && !isManualInvoiceNumber) {
        ctx.addIssue({
          path: ["invoiceNumber"],
          code: z.ZodIssueCode.custom,
          message: t("invoiceNoIsRequired"),
        });
      }
      if (!val.manualInvoiceNumber?.trim() && isManualInvoiceNumber) {
        ctx.addIssue({
          path: ["manualInvoiceNumber"],
          code: z.ZodIssueCode.custom,
          message: t("invoiceNoIsRequired"),
        });
      }
    });

  const defaultValues = {
    party: transactionSettings.setCashSaleByDefault
      ? { idx: "cash", name: t(INVOICE_TYPE_TITLE_CASH["sale"]) }
      : "",
    invoiceNumber: prevSerialNumber,
    manualInvoiceNumber: "",
    date: new Date(),
    remarks: "",
    receivedAmount: "",
    paymentMethod: paymentMethods[0]?.idx,
    imageData: {
      images: [],
      deletedImagesId: [],
    },
  };

  const form = useForm({
    resolver: zodResolver(invoiceSchema),
    defaultValues: defaultValues,
  });

  const isOnCash = (form.watch("party") as any)?.idx === "cash";

  const watchreceivedAmount = Number(form.watch("receivedAmount"));

  const totalAmountSum = totalAmount - Number(form.watch("receivedAmount"));
  const editMode = false;

  const createOrUpdateSalesMutation = useCreateOrUpdateSales({
    editMode,
    onSuccess: (data) => {
      if (isSaveAndPrint) {
        setTransactionDetail(data);
        // if (invoiceSettings?.defaultPrintType === "regular") {
        //   onSuccess?.();
        //   toast({
        //     intent: "successOutline",
        //     title: `${INVOICE_TYPE_MESSAGE_TITLE["sale"]} created successfully`,
        //   });
        //   router.push(`/preview-invoice/sale?invoiceId=${data?.idx}`);
        // }
      } else {
        toast({
          intent: "successOutline",
          title: t("addedSuccessfully", {
            text: t(INVOICE_TYPE_MESSAGE_TITLE["sale"]),
          }),
        });
        form.reset(defaultValues);
        onSuccess?.();
      }
    },
    onError: ({ response }) => {
      setIsSaveAndPrint(false);
      let errorMessage = "";
      if (response?.data?.detail?.meta) {
        // billing item errors, item tax ones included, nest inside meta
        errorMessage = getFirstErrorMessage(response?.data?.detail?.meta);
      } else {
        errorMessage = response?.data?.detail?.number?.[0]
          ? t("invoiceWithThisNumberAlreadyExist")
          : (response?.data?.detail?.total_amount?.[0] ??
            response?.data?.detail?.note?.[0]);
      }

      return toast({
        intent: "destructiveOutline",
        title:
          errorMessage || response?.data?.detail || t("somethingWentWrong"),
      });
    },
  });

  const { setValue } = form;

  useEffect(() => {
    if (isOnCash) {
      setValue("receivedAmount", totalAmount);
      setReceiveChecked(true);
    } else {
      setValue("receivedAmount", "");
      setReceiveChecked(false);
    }
  }, [isOnCash, totalAmount, setValue]);

  function onSubmit(data) {
    const billingItems = invoiceForm?.billingItems?.map((billingItem) => {
      const {
        idx,
        rate,
        quantity,
        discountAmount,
        isSecondaryUnit,
        taxPercent,
        taxCode,
        taxAmount,
        rateType,
      } = billingItem;
      const hasItemTax = hasQuickPosItemTax(billingItem, itemWiseTax);
      return {
        item: idx,
        rate: rate,
        quantity: quantity,
        // an untaxed item is sent without meta.taxation
        ...(hasItemTax && {
          meta: toItemTaxationMeta({
            // the item's own tax name picks among rates sharing its percent;
            // with no name, the first rate at its percent
            taxName: getTaxRateName(taxRate, taxPercent, taxCode) || taxCode,
            taxPercent,
            taxAmount,
            rateType,
          }),
        }),
        discount_amount: discountAmount
          ? Number(Number(discountAmount).toFixed(2))
          : 0,
        secondary_unit: isSecondaryUnit,
      };
    });

    const concatenatedSerialNumber = isManualInvoiceNumber
      ? getHiddenInvoiceNumber()
      : getConcatenatedPrefixAndSerial(data.invoiceNumber);

    const additionalCharges = invoiceForm?.charges?.map((item) => ({
      ...item,
      charge: Number(item.charge),
    }));

    let formData = new FormData();
    formData.append("type", "sale");
    formData.append("from_account", data.paymentMethod);
    formData.append("used_amount", data.receivedAmount);
    formData.append("number", concatenatedSerialNumber);
    formData.append("manual_number", data.manualInvoiceNumber);
    formData.append("date", formatISO(new Date(data.date)));
    formData.append("party", data.party.idx === "cash" ? "" : data.party.idx);
    formData.append("note", data.remarks);
    formData.append("billing_total", subtotal.toFixed(2));
    formData.append("total_amount", totalAmount);

    // the bill-level tax rate picked in the tax dialog; a tax with no name
    // picked (added with the country's default rate) takes the first rate at
    // its percent, and goes without `taxation` when no rate has that percent
    const billTaxPercent = invoiceForm.tax?.taxPercent;
    const hasBillTax = !!billTaxPercent && billTaxPercent !== "None";
    const billTaxName = hasBillTax
      ? invoiceForm.tax?.taxName || getTaxRateName(taxRate, billTaxPercent)
      : "";

    formData.append(
      "meta",
      JSON.stringify({
        details: {
          ...(invoiceForm.tax.taxPercent !== "None" && {
            tax_percent: invoiceForm.tax.taxPercent,
          }),
          discount_amount: invoiceForm.discount.discountAmount || 0,
          additional_charges: additionalCharges,
        },
        taxation: billTaxName
          ? { name: billTaxName, rate: Number(billTaxPercent) }
          : null,
        billing_items: billingItems.length ? billingItems : [],
      }),
    );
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

    if (totalAmountSum < 0) {
      toast({
        intent: "destructiveOutline",
        title: t("pleaseEnterValidAmount"),
      });
    } else if (isGreaterThanGivenDigits(totalAmount)) {
      toast({
        intent: "destructiveOutline",
        title: "Total Amount must be less than 8 digits.",
      });
    } else {
      createOrUpdateSalesMutation.mutate(formData);
    }
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="manualInvoiceNumber"
                  render={({ field }) => (
                    <FormItem
                      className={!isManualInvoiceNumber ? "hidden" : ""}
                    >
                      <div className="flex items-center justify-between">
                        <FormLabel>{t(INVOICE_TYPE_NUMBER["sale"])}</FormLabel>
                        <Button
                          size="2"
                          intent="plain"
                          className="p-0 h-auto"
                          onClick={() => setIsManualInvoiceNumber(false)}
                        >
                          {t("autoGenerate")}
                        </Button>
                      </div>
                      <FormControl>
                        <Input intent="transparent" maxLength={25} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                <FormField
                  control={form.control}
                  name="invoiceNumber"
                  render={({ field }) => (
                    <FormItem className={isManualInvoiceNumber ? "hidden" : ""}>
                      <div className="flex items-center justify-between">
                        <FormLabel>{t(INVOICE_TYPE_NUMBER["sale"])}</FormLabel>
                        <Button
                          size="2"
                          intent="plain"
                          className="p-0 h-auto"
                          onClick={() => setIsManualInvoiceNumber(true)}
                        >
                          {t("manual")}
                        </Button>
                      </div>
                      <FormControl>
                        <PrefixAndSerialInput
                          type="sale"
                          serialNumbers={serialNumbers}
                          {...field}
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
                      <FormLabel>{t("invoiceDate")}</FormLabel>
                      <DatePicker
                        date={field.value}
                        setDate={field.onChange}
                        notPermittedToUse={isTransactionDateLocked}
                      />
                    </FormItem>
                  )}
                />
              </div>
              <FormField
                control={form.control}
                name="party"
                render={({ field }) => (
                  <FormItem className="w-full sm:w-auto">
                    <div className="flex items-center justify-between">
                      <FormLabel>{t("billTo")}</FormLabel>
                      {typeof (field.value as any)?.balance === "number" &&
                        !isNaN((field.value as any)?.balance) && (
                          <AmountIndicator
                            value={(field.value as any)?.balance}
                          />
                        )}
                    </div>
                    <PartiesCombobox
                      {...field}
                      autoFocus={!transactionSettings.setCashSaleByDefault}
                      viewOnCashItem={true}
                      type="sale"
                      placeholder="searchForParty"
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormSeparator className="border-dashed border-t-border" />
              <BodyMd className="text-default-secondary">
                {t("totalAmount")}:{" "}
                <span className="text-default font-semibold">
                  {currencyFormatter(totalAmount)}
                </span>
              </BodyMd>
              <div className="space-y-3">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-6">
                  <FormField
                    control={form.control}
                    name="receivedAmount"
                    render={({ field }) => (
                      <FormItem className="flex-col gap-1">
                        <Label className="flex-shrink-0 flex items-center gap-x-2">
                          <Checkbox
                            disabled={isOnCash}
                            checked={receiveChecked}
                            onCheckedChange={(checked) => {
                              setReceiveChecked(checked === true);
                              if (checked) {
                                field.onChange(totalAmount);
                              }
                            }}
                          />
                          {t("receivedAmount")}
                        </Label>
                        <FormControl>
                          <FormItem>
                            <InputWithCurrencyPrefix
                              disabled={receiveChecked}
                              intent="transparent"
                              autoComplete="off"
                              {...field}
                            />
                          </FormItem>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="paymentMethod"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("paymentMethod")}</FormLabel>
                        <PaymentSelect
                          value={field.value}
                          options={paymentMethods}
                          onChange={(value) => field.onChange(value)}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                {watchreceivedAmount > 0 && !isOnCash && !receiveChecked && (
                  <>
                    {totalAmountSum < 0 && (
                      <>
                        <BodyMd className="flex items-center gap-2 text-error">
                          <span className="text-icon-error">
                            <svg
                              xmlns="http://www.w3.org/2000/svg"
                              width="20"
                              height="20"
                              fill="none"
                              viewBox="0 0 20 20"
                            >
                              <path
                                fill="#E5484D"
                                d="M10 6a.75.75 0 01.75.75v3.5a.75.75 0 01-1.5 0v-3.5A.75.75 0 0110 6zM11 13a1 1 0 11-2 0 1 1 0 012 0z"
                              ></path>
                              <path
                                fill="currentcolor"
                                fillRule="evenodd"
                                d="M17 10a7 7 0 11-14 0 7 7 0 0114 0zm-1.5 0a5.5 5.5 0 11-11 0 5.5 5.5 0 0111 0z"
                                clipRule="evenodd"
                              ></path>
                            </svg>
                          </span>
                          <span className="text-error">
                            {t("receivedAmountCannotBeGreaterThanTotalAmount")}
                          </span>
                        </BodyMd>
                        <div className="bg-surface-primary p-3 rounded-4 flex justify-between">
                          <BodyMd className="text-primary-hover">
                            {t("changeAmount")}:
                          </BodyMd>
                          <BodyMd className="font-medium text-primary-hover">
                            {currencyFormatter(Math.abs(totalAmountSum))}
                          </BodyMd>
                        </div>
                      </>
                    )}

                    {totalAmountSum > 0 && (
                      <div className="bg-surface-secondary p-3 rounded-4 flex justify-between">
                        <BodyMd className="text-secondary-hover">
                          {t("balanceDue")}:
                        </BodyMd>
                        <BodyMd className="font-medium text-secondary-hover">
                          {currencyFormatter(totalAmountSum)}
                        </BodyMd>
                      </div>
                    )}
                  </>
                )}
              </div>

              <FormSeparator className="border-dashed border-t-border" />
              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("notesOrRemarks")}</FormLabel>
                    <FormControl>
                      <Textarea
                        rows={3}
                        intent="transparent"
                        placeholder="enterNoteOrDescription"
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
                    />
                  </FormItem>
                )}
              />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <DialogClose asChild>
              <Button intent="ghost">{t("cancel")}</Button>
            </DialogClose>
            <ButtonWithLoader
              disabledAndLoading={
                createOrUpdateSalesMutation?.isPending && !isSaveAndPrint
              }
              type="submit"
              iconStart={SaveIcon}
              intent="outline"
            >
              {t("saveOnly")}
            </ButtonWithLoader>
            {/* {invoiceSettings?.defaultPrintType === "thermal" ? (
                  <ThermalPrinterButton
                    disabledAndLoading={
                      isSaveAndPrint && createOrUpdateSalesMutation?.isPending
                    }
                    printerAction={() => {
                      onSuccess?.();
                      toast({
                        intent: "successOutline",
                        title: `${INVOICE_TYPE_MESSAGE_TITLE["sale"]} created successfully`,
                      });
                    }}
                    setIsSaveAndPrint={setIsSaveAndPrint}
                    business={business}
                    invoiceSettings={invoiceSettings}
                    isConfirmSale={true}
                    invoiceDetails={transactionDetail}
                  />
                ) : (
                  <ButtonWithLoader
                    type="submit"
                    disabledAndLoading={
                      isSaveAndPrint && createOrUpdateSalesMutation?.isPending
                    }
                    onClick={() => {
                      setIsSaveAndPrint(true);
                    }}
                    iconStart={PrintIcon}
                  >
                    Save & Print
                  </ButtonWithLoader>
                )} */}

            <ThermalPrinterButton
              disabledAndLoading={
                isSaveAndPrint && createOrUpdateSalesMutation?.isPending
              }
              printerAction={() => {
                onSuccess?.();
                toast({
                  intent: "successOutline",
                  title: t("addedSuccessfully", {
                    text: t(INVOICE_TYPE_MESSAGE_TITLE["sale"]),
                  }),
                });
              }}
              setIsSaveAndPrint={setIsSaveAndPrint}
              business={business}
              invoiceSettings={invoiceSettings}
              isConfirmSale={true}
              invoiceDetails={transactionDetail}
            />
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};
const SaveIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="16"
    height="16"
    fill="none"
    viewBox="0 0 16 16"
  >
    <mask
      id="mask0_1620_4048"
      width="16"
      height="16"
      x="0"
      y="0"
      maskUnits="userSpaceOnUse"
      style={{ maskType: "alpha" }}
    >
      <path fill="currentColor" d="M0 0h16v16H0z"></path>
    </mask>
    <g mask="url(#mask0_1620_4048)">
      <path
        fill="currentColor"
        d="M3.333 14q-.55 0-.941-.392A1.28 1.28 0 0 1 2 12.667V3.333q0-.55.392-.941Q2.783 2 3.333 2h7.45a1.32 1.32 0 0 1 .934.383l1.9 1.9q.183.184.283.425t.1.509v7.45q0 .55-.392.941a1.28 1.28 0 0 1-.941.392zm9.334-8.767-1.9-1.9H3.333v9.334h9.334zM8 12q.834 0 1.417-.583Q10 10.833 10 10t-.583-1.417A1.93 1.93 0 0 0 8 8q-.834 0-1.417.583A1.93 1.93 0 0 0 6 10q0 .834.583 1.417Q7.167 12 8 12M4.667 6.667h4.666a.65.65 0 0 0 .475-.192A.65.65 0 0 0 10 6V4.667a.65.65 0 0 0-.192-.475A.65.65 0 0 0 9.333 4H4.667a.65.65 0 0 0-.475.192.65.65 0 0 0-.192.475V6q0 .283.192.475a.65.65 0 0 0 .475.192"
      ></path>
    </g>
  </svg>
);
export { ConfirmSaleDialog };
