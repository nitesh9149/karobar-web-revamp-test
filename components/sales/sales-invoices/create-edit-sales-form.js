import {
  Button,
  ButtonAsInput,
  ButtonWithLoader,
} from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  DatePicker,
  Input,
  InputwithIcons,
  PositiveDecimalInput,
} from "@/components/ui/input";
import { useFieldArray, useForm } from "react-hook-form";
import { InvoiceTable } from "./invoice-table";
import {
  Dialog,
  DialogBack,
  DialogClose,
  DialogTrigger,
} from "@/components/ui/dialog";
import { PrefixDialogContent, PrefixForm } from "../payment/prefix-form";
import { IconButton } from "@/components/ui/icon-button";
import {
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  MinusIcon,
  PdfIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import { Textarea } from "@/components/ui/text-area";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { cn, incrementSerialNumber } from "@/utils";
import { PaymentSelect } from "@/components/payment-select";
import { MultiImageUpload } from "@/components/multi-image-upload";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Checkbox } from "@/components/ui/checkbox";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Fragment, useEffect, useState } from "react";
import { PartiesCombobox } from "@/components/parties-combobox";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";
import { useToast } from "@/hooks/use-toast";
import { useToggle } from "@/hooks/use-toggle";
import { addDays, differenceInDays, formatISO } from "date-fns";
import { useCreateOrUpdateSales } from "@/query-mutations/sales";
import { useFeatureSetting } from "@/context/feature-setting";
import { useShallow } from "zustand/react/shallow";
import { useRouter } from "next/router";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";

function CreateEditSalesForm({
  type,
  readOnlyMode = false,
  editMode = false,
  prevSerialNumber,
  transactionDetail,
  showDiscountSection = false,
  showTaxSection = false,
  showRoundoffSection = false,
}) {
  const [serialNumber, setSerialNumber] = useState(prevSerialNumber);
  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);
  const [showDiscount, setShowDiscount] = useState(showDiscountSection);
  const [showTax, setShowTax] = useState(showTaxSection);
  const [showRoundoff, setShowRoundoff] = useState(showRoundoffSection);
  const [receiveChecked, setReceiveChecked] = useState(false);
  const [showPrefixDialog, togglePrefixDialog] = useToggle(false);
  const [isDiscountAmountFocused, setIsDiscountAmountFocused] = useState(false);

  const { toast } = useToast();
  const router = useRouter();

  const { inventorySettings, taxRate, transactionSettings } = useFeatureSetting(
    useShallow((state) => ({
      inventorySettings: state.inventorySettings,
      taxRate: state.taxRate,
      transactionSettings: state.transactionSettings,
    }))
  );

  const imagesFieldName = ["image_1", "image_2", "image_3"];

  const transactionImages = imagesFieldName.map((fieldName) =>
    transactionDetail?.[fieldName]
      ? {
          id: fieldName,
          preview: transactionDetail?.[fieldName],
        }
      : null
  );
  const additionalCharges = transactionDetail?.details.meta.additional_charges;

  const invoiceItemsDetail = transactionDetail?.items.map((item) => {
    const obj = {
      name: {
        idx: item.item,
        name: item.item_name,
        sales_price: item.rate,
        primary_unit_title: item.primary_unit_title,
        secondary_unit_title: item.secondary_unit_title,
        conversion_rate: item.conversion_rate,
      },
      quantity: Number(item.quantity),
      rate: Number(item.rate),
      discountPercent: item.discount_percent.toString(),
      discountAmount: "",
      taxPercent: item.tax_percent,
      taxAmount: "",
      amount: "",
    };
    return obj;
  });

  const daysInDueDate = transactionDetail?.due_date
    ? differenceInDays(
        new Date(transactionDetail?.due_date),
        new Date(transactionDetail?.date)
      ).toString()
    : "none";

  const defaultValues = {
    party: transactionDetail?.party
      ? {
          idx: transactionDetail?.party,
          name: transactionDetail?.party_details.name,
          balance: transactionDetail?.party_details.balance,
        }
      : editMode
      ? { idx: "cash", name: "Cash Sales" }
      : "",
    invoiceNumber: serialNumber || "",
    date: transactionDetail?.date
      ? new Date(transactionDetail?.date)
      : new Date(),
    invoiceItems: invoiceItemsDetail || [
      {
        name: "",
        quantity: "",
        rate: "",
        discountPercent: "",
        discountAmount: "",
        taxPercent: "",
        taxAmount: "",
        amount: "",
      },
    ],
    remarks: transactionDetail?.note || "",
    tax: {
      taxPercent:
        Number(transactionDetail?.details.tax_percent) >= 0
          ? transactionDetail?.details.tax_percent
          : "None",
      taxAmount: "",
    },
    totalAmount: transactionDetail?.total_amount || "",
    discount: {
      discountPercent: transactionDetail?.details.discount_percent || "",
      discountAmount: "",
    },
    charges: additionalCharges || [],
    subtotal: "",
    roundOff: Number(transactionDetail?.details.round_off) || 0,
    receivedAmount: transactionDetail?.used_amount || "",
    paymentMode: transactionDetail?.from_account || "",
    dueDate: daysInDueDate,
    images: transactionImages,
  };

  const form = useForm({
    resolver: zodResolver(invoiceSchema),
    defaultValues: defaultValues,
  });

  const { fields, append, remove } = useFieldArray({
    name: "charges",
    control: form.control,
  });

  const { data: paymentMethods } = usePaymentAccounts();

  const isOnCash = form.watch("party")?.idx === "cash";

  const isTotalAmountDisabled =
    form.getValues("invoiceItems").length > 0 &&
    (form.getValues("invoiceItems")[0].quantity ||
      form.getValues("invoiceItems")[0].rate)
      ? true
      : false;

  const watchTotalAmount = form.watch("totalAmount");

  const watchreceivedAmount = form.watch("receivedAmount");

  const totalAmountSum =
    Number(form.watch("totalAmount")) - Number(form.watch("receivedAmount"));

  const subtotal = form
    .watch("invoiceItems")
    ?.reduce((total, curr) => total + Number(curr.amount), 0);

  const discountPercent = form.watch("discount").discountPercent || 0;

  const taxPercent = form.watch("tax").taxPercent;

  const roundOffValue = form.watch("roundOff");

  const charges = form
    .watch("charges")
    ?.reduce((total, curr) => total + Number(curr.charge), 0);

  useEffect(() => {
    if (prevSerialNumber) {
      setSerialNumber(incrementSerialNumber(prevSerialNumber));
    }
    !editMode && serialNumber
      ? form.setValue("invoiceNumber", serialNumber)
      : form.setValue("invoiceNumber", transactionDetail?.number);

    const discountAmount = subtotal * (Number(discountPercent) / 100);
    if (!isDiscountAmountFocused) {
      form.setValue("discount", {
        discountPercent: discountPercent,
        discountAmount: discountAmount.toFixed(2),
      });
    }
    const discountedAmount = subtotal - discountAmount;
    const taxAmount =
      taxPercent === "None" ? 0 : discountedAmount * (Number(taxPercent) / 100);

    form.setValue("tax", {
      taxPercent: taxPercent,
      taxAmount: taxAmount.toFixed(2),
    });

    const total =
      subtotal - discountAmount + taxAmount + charges + roundOffValue;
    if (subtotal) {
      subtotal && form.setValue("totalAmount", Number(total).toFixed(2));
      form.clearErrors("totalAmount");
    }
  }, [
    charges,
    subtotal,
    discountPercent,
    taxPercent,
    roundOffValue,
    isDiscountAmountFocused,
    form,
    prevSerialNumber,
    serialNumber,
    editMode,
    transactionDetail,
  ]);

  const createOrUpdateSalesMutation = useCreateOrUpdateSales({
    editMode,
    onSuccess: (data) => {
      form.reset(defaultValues);
      if (saveAndAddNewMode) {
        setSaveAndAddNewMode(false);
        setSerialNumber(incrementSerialNumber(data.number));
      } else {
        router.push("/sales-invoices");
      }
      toast({
        intent: "successOutline",
        title: `Sales invoice ${editMode ? "updated" : "created"} successfully`,
      });
    },
    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail || "Something Went Wrong",
      });
    },
  });

  function onSubmit(data) {
    const isBillingItems = data.invoiceItems.filter(
      (element) => element.rate || element.quantity || element.item_name
    );

    const additionalCharges = data?.charges;

    const billingItems = data?.invoiceItems?.map((obj) => {
      const { name, rate, quantity, taxPercent, discountPercent } = obj;
      return {
        item: name?.idx,
        secondary_unit: name?.secondary_unit ? true : false,
        rate: rate,
        quantity: quantity,
        tax_percent: taxPercent,
        discount_percent: discountPercent || 0,
      };
    });

    let formData = new FormData();
    formData.append("type", type);
    formData.append("number", data.invoiceNumber);
    formData.append("date", formatISO(new Date(data.date)));
    formData.append("party", data.party.idx === "cash" ? "" : data.party.idx);
    formData.append("from_account", data.paymentMode);
    formData.append("note", data.remarks);
    formData.append("total_amount", data.totalAmount);
    formData.append("used_amount", data.receivedAmount);

    const dueDate = addDays(new Date(), Number(data.dueDate));
    
    formData.append(
      "meta",
      JSON.stringify({
        details: {
          ...(data.tax.taxPercent !== "None" && {
            tax_percent: data.tax.taxPercent,
          }),
          discount_percent: data.discount.discountPercent,
          round_off: data.roundOff,
          additional_charges: additionalCharges,
          ...(!isNaN(Number(data.dueDate)) && {
            due_date: formatISO(new Date(dueDate)),
          }),
        },
        billing_items: isBillingItems.length ? billingItems : [],
      })
    );

    data.images.forEach((image, i) => {
      if (!editMode) {
        image?.type && formData.append(`image_${i + 1}`, image);
      } else {
        if (!image) {
          formData.append(`image_${i + 1}`, "");
        } else {
          image?.type && formData.append(`image_${i + 1}`, image);
        }
      }
    });
    if (data.receivedAmount > data.totalAmount) {
      toast({
        intent: "destructiveOutline",
        title: "Please enter valid amount",
      });
    } else {
      createOrUpdateSalesMutation.mutate(formData);
    }
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <section className="bg-background rounded-5 p-8">
          <div className="flex items-center justify-between flex-wrap gap-6">
            <FormField
              control={form.control}
              name="party"
              render={({ field }) => (
                <FormItem className="w-full sm:w-auto">
                  <div className="flex items-center justify-between">
                    <FormLabel>Bill to </FormLabel>
                    {typeof field.value?.balance === "number" &&
                      !isNaN(field.value?.balance) && (
                        <AmountIndicator value={field.value?.balance} />
                      )}
                  </div>
                  <PartiesCombobox
                    {...field}
                    viewOnCashItem
                    className="min-w-[300px]"
                    contentClassname="min-w-[400px]"
                    placeholder="Search for party"
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full sm:w-[400px]">
              <FormField
                control={form.control}
                name="invoiceNumber"
                render={({ field }) => (
                  <FormItem className="flex-col-reverse">
                    <FormMessage />
                    <FormControl>
                      {editMode || field.value?.split("-")?.length > 1 ? (
                        <Dialog
                          open={showPrefixDialog}
                          onOpenChange={togglePrefixDialog}
                        >
                          <DialogTrigger asChild>
                            <ButtonAsInput
                              intent="ghost"
                              disabled={editMode}
                              iconEnd={<ChevronRight />}
                              type="button"
                              displayValue={field.value}
                              containerClassname="truncate"
                            >
                              {field.value}
                            </ButtonAsInput>
                          </DialogTrigger>
                          <PrefixDialogContent
                            title={`Change Prefix`}
                            leadingNode={
                              <DialogBack onClick={togglePrefixDialog} />
                            }
                          >
                            <PrefixForm
                              value={field.value}
                              onClose={togglePrefixDialog}
                              onChange={(value) => field.onChange(value)}
                            />
                          </PrefixDialogContent>
                        </Dialog>
                      ) : (
                        <Input
                          intent="transparent"
                          type="number"
                          placeholder={`Enter invoice no.`}
                          {...field}
                        />
                      )}
                    </FormControl>
                    <div className="flex items-center justify-between">
                      <FormLabel>Invoice No.</FormLabel>
                      {!editMode && field?.value?.split("-")?.length < 2 && (
                        <Dialog
                          open={showPrefixDialog}
                          onOpenChange={togglePrefixDialog}
                        >
                          <DialogTrigger asChild>
                            <Button
                              intent="plain"
                              className="py-0 h-auto"
                              size="2"
                            >
                              Add Prefix
                            </Button>
                          </DialogTrigger>
                          <PrefixDialogContent
                            title={
                              field.value?.split("-")?.length > 1
                                ? `Change Prefix`
                                : `Add Prefix`
                            }
                            leadingNode={
                              <DialogBack onClick={togglePrefixDialog} />
                            }
                          >
                            <PrefixForm
                              value={field.value}
                              onClose={togglePrefixDialog}
                              onChange={(value) => field.onChange(value)}
                            />
                          </PrefixDialogContent>
                        </Dialog>
                      )}
                    </div>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="date"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Invoice Date</FormLabel>
                    <DatePicker
                      readOnly={readOnlyMode}
                      date={field.value}
                      setDate={field.onChange}
                    />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <hr className="my-8 text-surface" />
          <div className="mb-8">
            <InvoiceTable
              form={form}
              editMode={editMode}
              inventorySettings={inventorySettings}
              taxRate={transformTaxOptions(taxRate)}
              itemsDetail={transactionDetail?.items}
            />
          </div>
          <div className="flex justify-between flex-wrap gap-6 items-start">
            <div className="flex flex-col gap-4">
              <FormField
                control={form.control}
                name="remarks"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Notes or Remarks</FormLabel>
                    <FormControl>
                      <Textarea
                        className="w-full sm:w-[400px]"
                        rows="3"
                        placeholder="eg. It was great doing business with you."
                        {...field}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="images"
                render={({ field: { value, onChange } }) => (
                  <FormItem className="w-fit">
                    <FormLabel>Attach Images</FormLabel>
                    <MultiImageUpload
                      imageCount={3}
                      value={value}
                      onChange={onChange}
                    />
                  </FormItem>
                )}
              />
            </div>
            <ul className="w-[450px] flex flex-col gap-4">
              {subtotal > 0 && (
                <Fragment>
                  {showDiscount && (
                    <li>
                      <FormField
                        control={form.control}
                        name="discount"
                        render={({ field: { value, onChange } }) => (
                          <FormItem className="flex-row gap-x-4 justify-between items-center">
                            <FormLabel className="font-normal text-16 flex-shrink-0">
                              Discount
                            </FormLabel>
                            <FormControl>
                              <div className="flex items-center gap-2">
                                <PositiveDecimalInput
                                  className="w-[100px] pr-7"
                                  endIcon="%"
                                  value={value.discountPercent}
                                  onChange={(value) => {
                                    onChange({
                                      discountAmount: (
                                        subtotal *
                                        (value / 100)
                                      ).toFixed(2),
                                      discountPercent: value,
                                    });
                                    // const total =
                                    //   subtotal + subtotal * (event / 100);
                                    // form.setValue("subtotal", total);
                                  }}
                                />
                                <span className="material-symbols-outlined text-icon-primary !text-18">
                                  link
                                </span>
                                <PositiveDecimalInput
                                  className="w-[130px]"
                                  startIcon="Rs."
                                  readOnly={readOnlyMode}
                                  onFocus={() => {
                                    setIsDiscountAmountFocused(true);
                                  }}
                                  onBlur={() => {
                                    setIsDiscountAmountFocused(false);
                                  }}
                                  value={value.discountAmount}
                                  onChange={(value) =>
                                    onChange({
                                      discountPercent:
                                        value && subtotal
                                          ? ((value / subtotal) * 100).toFixed(
                                              2
                                            )
                                          : "",
                                      discountAmount: value,
                                    })
                                  }
                                />
                                <IconButton
                                  onClick={() => {
                                    setShowDiscount(false);
                                  }}
                                  intent="plain"
                                >
                                  <TrashIcon />
                                </IconButton>
                              </div>
                            </FormControl>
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
                          <FormItem className="flex-row gap-x-4 justify-between items-center">
                            <FormLabel className="font-normal text-16 flex-shrink-0">
                              Tax
                            </FormLabel>
                            <FormControl>
                              <div className="flex items-center gap-2">
                                <Select
                                  value={value.taxPercent}
                                  onValueChange={(textPercentValue) => {
                                    if (
                                      form.getValues("discount").discountAmount
                                    ) {
                                      const discountedTotal =
                                        subtotal -
                                        Number(
                                          form.getValues("discount")
                                            .discountAmount
                                        );
                                      onChange({
                                        taxAmount:
                                          textPercentValue != "None"
                                            ? (
                                                discountedTotal *
                                                (Number(textPercentValue) / 100)
                                              ).toFixed(2)
                                            : "",
                                        taxPercent: textPercentValue,
                                      });
                                    } else {
                                      onChange({
                                        ...value,
                                        taxPercent: textPercentValue,
                                      });
                                    }
                                  }}
                                >
                                  <FormControl>
                                    <SelectTrigger
                                      className="flex-shrink-0"
                                      size="2"
                                      intent="transparent"
                                      endIcon
                                    >
                                      <SelectValue placeholder="Select Account Type" />
                                    </SelectTrigger>
                                  </FormControl>
                                  <SelectContent>
                                    {transformTaxOptions(taxRate).map(
                                      ({ label, value }) => (
                                        <SelectItemWithItemText
                                          key={value}
                                          value={value}
                                        >
                                          {label}
                                        </SelectItemWithItemText>
                                      )
                                    )}
                                  </SelectContent>
                                </Select>
                                <PositiveDecimalInput
                                  className="w-[130px]"
                                  startIcon="Rs."
                                  disabled={true}
                                  value={value.taxAmount}
                                />
                                <IconButton
                                  onClick={() => {
                                    setShowTax(false);
                                  }}
                                  intent="plain"
                                >
                                  <TrashIcon />
                                </IconButton>
                              </div>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </li>
                  )}
                  {fields.length > 0 && (
                    <ul className="flex flex-col gap-4">
                      {fields.map((field, index) => (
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
                                      onChange={(event) =>
                                        onChange({
                                          ...value,
                                          title: event.target.value,
                                        })
                                      }
                                      placeholder="Enter charge name"
                                    />
                                    <div className="w-[130px] flex-shrink-0">
                                      <PositiveDecimalInput
                                        startIcon="Rs."
                                        readOnly={readOnlyMode}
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
                                      onClick={() => {
                                        remove(index);
                                      }}
                                      intent="plain"
                                    >
                                      <TrashIcon />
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
                        render={({ field }) => (
                          <FormItem className="flex-row gap-x-4 justify-between items-center">
                            <FormLabel className="font-normal text-16 flex-shrink-0">
                              Round Off
                            </FormLabel>
                            <FormControl>
                              <div className="flex items-center gap-2">
                                <IconButton
                                  onClick={() => {
                                    field.onChange(roundOffValue + 1);
                                  }}
                                >
                                  <PlusIcon />
                                </IconButton>
                                <IconButton
                                  onClick={() => {
                                    field.onChange(roundOffValue - 1);
                                  }}
                                  intent="neutralOutline"
                                >
                                  <MinusIcon />
                                </IconButton>
                                <InputwithIcons
                                  className="w-[130px]"
                                  startIcon="Rs."
                                  type="number"
                                  readOnly={readOnlyMode}
                                  value={roundOffValue || ""}
                                  onChange={(e) => {
                                    field.onChange(Number(e.target.value));
                                  }}
                                />
                                <IconButton
                                  onClick={() => {
                                    setShowRoundoff(false);
                                  }}
                                  intent="plain"
                                >
                                  <TrashIcon />
                                </IconButton>
                              </div>
                            </FormControl>
                          </FormItem>
                        )}
                      />
                    </li>
                  )}
                  <li className="flex flex-wrap gap-y-6 gap-x-8">
                    {!showDiscount && (
                      <Button
                        iconStart={PlusIcon}
                        onClick={() => {
                          setShowDiscount(true);
                        }}
                        className="flex-shrink-0 p-0"
                        intent="plain"
                      >
                        Add Discount
                      </Button>
                    )}

                    {!showTax && (
                      <Button
                        onClick={() => {
                          setShowTax(true);
                        }}
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent="plain"
                      >
                        Add Tax
                      </Button>
                    )}
                    {!fields.length &&
                      transactionSettings.enableAdditionalCharges && (
                        <Button
                          onClick={() => append({ title: "", charge: "" })}
                          iconStart={PlusIcon}
                          className="flex-shrink-0 p-0"
                          intent="plain"
                        >
                          Add Charges
                        </Button>
                      )}
                    {fields.length > 0 && (
                      <Button
                        onClick={() => append({ title: "", charge: "" })}
                        className="flex-shrink-0 p-0"
                        iconStart={PlusIcon}
                        intent="plain"
                      >
                        Add More Charges
                      </Button>
                    )}
                    {!showRoundoff && transactionSettings.enableRoundOff && (
                      <Button
                        onClick={() => {
                          setShowRoundoff(true);
                        }}
                        iconStart={PlusIcon}
                        className="flex-shrink-0 p-0"
                        intent="plain"
                      >
                        Round Off
                      </Button>
                    )}
                  </li>

                  <hr className="border-soft my-3"></hr>
                </Fragment>
              )}

              <li>
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem className="flex-row gap-x-4 justify-between items-center">
                      <FormLabel className="text-16 flex-shrink-0">
                        Total Amount
                      </FormLabel>
                      <FormItem className="max-w-[250px]">
                        <FormControl>
                          <PositiveDecimalInput
                            startIcon="Rs."
                            disabled={isTotalAmountDisabled}
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    </FormItem>
                  )}
                />
              </li>
              {watchTotalAmount && !isOnCash && (
                <li>
                  <FormField
                    control={form.control}
                    name="receivedAmount"
                    render={({ field }) => (
                      <FormItem className="flex-row gap-x-4 justify-between items-center">
                        <Label className="font-normal text-16 flex-shrink-0 flex items-center gap-x-2">
                          <Checkbox
                            onCheckedChange={(checked) => {
                              setReceiveChecked(checked);
                              if (checked) {
                                field.onChange(watchTotalAmount);
                              }
                            }}
                          />
                          Received Amount
                        </Label>
                        <FormControl>
                          <FormItem className="max-w-[250px]">
                            <PositiveDecimalInput
                              startIcon="Rs."
                              readOnly={receiveChecked}
                              {...field}
                            />
                          </FormItem>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </li>
              )}
              {totalAmountSum != 0 && !isOnCash && (
                <li className="bg-surface-secondary p-3 rounded-4 flex justify-between">
                  {totalAmountSum > 0 && (
                    <>
                      <BodyMd className="text-secondary-hover">
                        Balance Due:
                      </BodyMd>
                      <BodyMd className="font-medium text-secondary-hover">
                        Rs.{" "}
                        {Number(watchTotalAmount) - Number(watchreceivedAmount)}
                      </BodyMd>
                    </>
                  )}
                  {totalAmountSum < 0 && (
                    <BodyMd className="text-secondary-hover">
                      Received amount can&apos;t be greater than total amount
                    </BodyMd>
                  )}
                </li>
              )}
              <li>
                <FormField
                  control={form.control}
                  name="paymentMode"
                  render={({ field }) => (
                    <FormItem className="flex-row gap-x-4 justify-between items-center">
                      <FormLabel className="font-normal text-16 flex-shrink-0">
                        Payment Mode
                      </FormLabel>
                      <FormItem className="min-w-[250px]">
                        <FormControl>
                          <PaymentSelect
                            value={field.value}
                            onChange={(value) => field.onChange(value)}
                            options={paymentMethods}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    </FormItem>
                  )}
                />
              </li>
              {totalAmountSum > 0 && !isOnCash && (
                <li>
                  <FormField
                    control={form.control}
                    name="dueDate"
                    render={({ field: { value, onChange } }) => (
                      <FormItem className="flex-row gap-x-4 justify-between items-center">
                        <FormLabel className="font-normal text-16 flex-shrink-0">
                          Due Date
                        </FormLabel>
                        <FormControl>
                          <FormItem className="min-w-[250px]">
                            <Select value={value} onValueChange={onChange}>
                              <FormControl>
                                <SelectTrigger
                                  className="flex-shrink-0"
                                  size="2"
                                  intent="transparent"
                                >
                                  <SelectValue placeholder="Set Date" />
                                </SelectTrigger>
                              </FormControl>
                              <SelectContent>
                                {dueDates.map(({ label, value }) => (
                                  <SelectItemWithItemText
                                    key={value}
                                    value={value}
                                  >
                                    {label}
                                  </SelectItemWithItemText>
                                ))}
                              </SelectContent>
                            </Select>
                          </FormItem>
                        </FormControl>
                      </FormItem>
                    )}
                  />
                </li>
              )}
            </ul>
          </div>
        </section>
        <div className="flex justify-end gap-3 mt-8">
          {!editMode && (
            <ButtonWithLoader
              disabledAndLoading={
                saveAndAddNewMode && createOrUpdateSalesMutation?.isPending
              }
              intent="outline"
              onClick={() => {
                setSaveAndAddNewMode(true);
              }}
              type="submit"
            >
              Save & Add New
            </ButtonWithLoader>
          )}
          <div className="flex">
            <ButtonWithLoader
              disabledAndLoading={
                !saveAndAddNewMode && createOrUpdateSalesMutation?.isPending
              }
              onClick={() => {
                setSaveAndAddNewMode(false);
              }}
              className="rounded-tr-none rounded-br-none"
              intent="primary"
              type="submit"
            >
              {editMode ? `Update Sales Invoice` : `Save Sales Invoice`}
            </ButtonWithLoader>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton
                  label="Generate Invoice"
                  className="rounded-tl-none rounded-bl-none bg-fill-primary-hover h-11.5"
                >
                  <ChevronDown />
                </IconButton>
              </DropdownMenuTrigger>

              <DropdownMenuContent align="end">
                <DropdownMenuItem>
                  <DropdownMenuIcon>
                    <PdfIcon />
                  </DropdownMenuIcon>
                  Generate Invoice
                </DropdownMenuItem>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
        </div>
      </form>
    </Form>
  );
}
//convert to label, value format
const transformTaxOptions = (data) => {
  if (!data) return [];
  return data.map((item) => {
    const key = Object.keys(item)[0];
    const value = item[key];
    return {
      label: value,
      value: key,
    };
  });
};
const AmountIndicator = ({ value }) => {
  const currencyFormatter = useCurrencyPositionFormatter();
  return (
    <BodySm
      className={cn("text-primary font-medium", value < 0 && "text-error")}
    >
      {currencyFormatter(Math.abs(value ?? 0))}
    </BodySm>
  );
};
const dueDates = [
  { label: "None", value: "none" },
  { label: "7 Days", value: "7" },
  { label: "15 Days", value: "15" },
  { label: "30 Days", value: "30" },
  { label: "45 Days", value: "45" },
  { label: "60 Days", value: "60" },
  { label: "Custom", value: "custom" },
];
const invoiceSchema = z
  .object({
    party: z.any().optional(),
    invoiceNumber: z.string().min(1, { message: `Invoice No is required` }),
    date: z.coerce.date(),
    invoiceItems: z.array(
      z.object({
        name: z.any().optional(),
        quantity: z.coerce.number().optional(),
        rate: z.coerce.number().optional(),
        discountPercent: z.string().optional(),
        discountAmount: z.coerce.number().optional(),
        taxPercent: z.coerce.number().optional(),
        taxAmount: z.coerce.number().optional(),
        amount: z.coerce.number().optional(),
      })
    ),
    tax: z.object({
      taxPercent: z.string().optional(),
      taxAmount: z.coerce.number().optional(),
    }),
    totalAmount: z.coerce
      .number()
      .gt(0, { message: "Total amount is required" }),
    receivedAmount: z.coerce.number().optional(),
    remarks: z.string().optional(),
    discount: z.object({
      discountPercent: z.coerce.number().optional(),
      discountAmount: z.coerce.number().optional(),
    }),
    roundOff: z.coerce.number().optional(),
    charges: z.array(
      z.object({
        title: z.string().optional(),
        charge: z.coerce.number().optional(),
      })
    ),
    paymentMode: z.string().min(1, { message: `Payment mode is required` }),
    dueDate: z.any().optional(),
    images: z.array(z.any()).optional(),
  })
  .superRefine((val, ctx) => {
    if (!val.party) {
      ctx.addIssue({
        path: ["party"],
        code: z.ZodIssueCode.custom,
        message: "Party name is required",
      });
    }
  });
export { CreateEditSalesForm };
