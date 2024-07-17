import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  DatePicker,
  Input,
  InputwithIcons,
  PositiveDecimalInput,
} from "@/components/ui/input";
import { useFieldArray, useForm } from "react-hook-form";
import { InvoiceTable } from "./invoice-table";
import { Dialog, DialogClose, DialogTrigger } from "@/components/ui/dialog";
import { PrefixDialogContent, PrefixForm } from "../payment/prefix-form";
import { IconButton } from "@/components/ui/icon-button";
import {
  ChevronDown,
  ChevronLeft,
  MinusIcon,
  PdfIcon,
  PlusIcon,
  TrashIcon,
} from "@/components/icons";
import { TextareaWithinForm } from "@/components/ui/text-area";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { cn } from "@/utils";
import { PaymentSelect } from "@/components/payment-select";
import { usePaymentAccounts } from "@/query-mutations/payment";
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
import { useEffect, useState } from "react";
import { PartiesCombobox } from "@/components/parties-combobox";

function CreateSalesForm({ readOnlyMode = false }) {
  const [showDiscount, setShowDiscount] = useState(false);
  const [showTax, setShowTax] = useState(false);
  const [showRoundoff, setShowRoundoff] = useState(false);
  const [roundOffValue, setRoundOffValue] = useState(0);
  const [receiveChecked, setReceiveChecked] = useState(false);
  const form = useForm({
    defaultValues: {
      partyName: "",
      invoiceNumber: "",
      date: new Date(),
      invoiceItems: [
        {
          name: "",
          quantity: "",
          rate: "",
          taxPercent: "",
          taxAmount: "",
          amount: "",
        },
      ],
      tax: { taxPercent: "none", taxAmount: "" },
      totalAmount: "",
      discount: { discountPercent: "", discountAmount: "" },
      charges: [],
      subtotal: "",
      roundOff: null,
      receivedAmount: "",
      paymentMode: "",
      dueDate: "",
      images: [null, null, null],
    },
  });
  const { fields, append, remove } = useFieldArray({
    name: "charges",
    control: form.control,
  });
  let prefix = "1";
  const { data: paymentMethods } = usePaymentAccounts();

  const watchTotalAmount = form.watch("totalAmount");

  const watchreceivedAmount = form.watch("receivedAmount");

  const totalAmountSum =
    Number(form.watch("totalAmount")) - Number(form.watch("receivedAmount"));

  const subtotal = form
    .watch("invoiceItems")
    ?.reduce((total, curr) => total + Number(curr.amount), 0);

  const discountPercent = form.watch("discount").discountPercent || 0;
  const taxPercent = form.watch("tax").taxPercent;

  const charges = form
    .watch("charges")
    ?.reduce((total, curr) => total + Number(curr.amount), 0);

  useEffect(() => {
    const discountAmount =
      subtotal * (Number(discountPercent) / 100).toFixed(2);

    form.setValue("discount", {
      discountPercent: discountPercent,
      discountAmount: discountAmount.toFixed(2),
    });
    const discountedAmount = subtotal - discountAmount;
    const taxAmount =
      taxPercent === "none" ? 0 : discountedAmount * (Number(taxPercent) / 100);

    form.setValue("tax", {
      taxPercent: taxPercent,
      taxAmount: taxAmount.toFixed(2),
    });

    const total =
      subtotal - discountAmount + taxAmount + charges + roundOffValue;

    form.setValue("totalAmount", total.toFixed(2));
  }, [charges, subtotal, discountPercent, taxPercent, roundOffValue, form]);

  function onSubmit(values) {
    console.log("vals", values);
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <section className="bg-background rounded-5 p-8">
          <div className="flex items-center justify-between flex-wrap gap-6">
            <FormField
              control={form.control}
              name="partyName"
              render={({ field }) => (
                <FormItem className="w-full sm:w-auto">
                  <div className="flex items-center justify-between">
                    <FormLabel>Bill to</FormLabel>
                    {field.value && (
                      <AmountIndicator value={field.value?.balance} />
                    )}
                  </div>
                  <FormControl>
                    <PartiesCombobox
                      {...field}
                      className="min-w-[300px]"
                      contentClassname="min-w-[400px]"
                      placeholder="Search for party"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-6 w-full sm:w-[400px]">
              <FormField
                control={form.control}
                name="invoiceNumber"
                render={({ field }) => (
                  <FormItem className="flex-col-reverse">
                    <FormControl>
                      <InputwithIcons
                        readOnly={readOnlyMode}
                        startIcon={prefix}
                        {...field}
                      />
                    </FormControl>
                    <div className="flex items-center justify-between">
                      <FormLabel>Invoice No.</FormLabel>
                      {!readOnlyMode && (
                        <Dialog>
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
                            title="Invoice Number"
                            leadingNode={
                              <DialogClose asChild>
                                <IconButton
                                  intent="ghost"
                                  label="Back to Payment In"
                                >
                                  <ChevronLeft />
                                </IconButton>
                              </DialogClose>
                            }
                          >
                            <PrefixForm
                              value={field.value}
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
            <InvoiceTable form={form} control={form.control} />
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
                      <TextareaWithinForm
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
                              onChange={(event) => {
                                onChange({
                                  discountAmount: (
                                    subtotal *
                                    (event / 100)
                                  ).toFixed(2),
                                  discountPercent: event,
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
                              value={value.discountAmount}
                              onChange={(event) =>
                                onChange({
                                  discountPercent: event
                                    ? ((event / subtotal) * 100).toFixed(2)
                                    : "",
                                  discountAmount: event,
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
                              onValueChange={(event) => {
                                if (form.getValues("discount").discountAmount) {
                                  const discountedTotal =
                                    subtotal -
                                    Number(
                                      form.getValues("discount").discountAmount
                                    );
                                  onChange({
                                    taxAmount:
                                      event != "none"
                                        ? (
                                            discountedTotal *
                                            (Number(event) / 100)
                                          ).toFixed(2)
                                        : "",
                                    taxPercent: event,
                                  });
                                } else {
                                  onChange({
                                    ...value,
                                    taxPercent: event,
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
                                {taxTypes.map(({ label, value }) => (
                                  <SelectItemWithItemText
                                    key={value}
                                    value={value}
                                  >
                                    {label}
                                  </SelectItemWithItemText>
                                ))}
                              </SelectContent>
                            </Select>
                            <PositiveDecimalInput
                              className="w-[130px]"
                              startIcon="Rs."
                              readOnly={true}
                              value={value.taxAmount}
                              onChange={(event) =>
                                onChange({
                                  ...value,
                                  taxAmount: event,
                                })
                              }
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
                                    value={value.amount}
                                    onChange={(event) => {
                                      onChange({
                                        ...value,
                                        amount: event,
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
                              onClick={() =>
                                setRoundOffValue(roundOffValue + 1)
                              }
                            >
                              <PlusIcon />
                            </IconButton>
                            <IconButton
                              onClick={() =>
                                setRoundOffValue(roundOffValue - 1)
                              }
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
                                setRoundOffValue(Number(e.target.value));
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
                {!fields.length && (
                  <Button
                    onClick={() => append({ title: "", amount: "" })}
                    iconStart={PlusIcon}
                    className="flex-shrink-0 p-0"
                    intent="plain"
                  >
                    Add Charges
                  </Button>
                )}
                {fields.length > 0 && (
                  <Button
                    onClick={() => append({ title: "", amount: "" })}
                    className="flex-shrink-0 p-0"
                    iconStart={PlusIcon}
                    intent="plain"
                  >
                    Add More Charges
                  </Button>
                )}
                {!showRoundoff && (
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
              <li>
                <FormField
                  control={form.control}
                  name="totalAmount"
                  render={({ field }) => (
                    <FormItem className="flex-row gap-x-4 justify-between items-center">
                      <FormLabel className="text-16 flex-shrink-0">
                        Total Amount
                      </FormLabel>
                      <FormControl>
                        <FormItem className="max-w-[250px]">
                          <InputwithIcons
                            startIcon="Rs."
                            type="number"
                            readOnly={readOnlyMode}
                            {...field}
                          />
                        </FormItem>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </li>
              {watchTotalAmount && (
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
                            <InputwithIcons
                              startIcon="Rs."
                              type="number"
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
              {totalAmountSum != 0 && (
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
                      <FormControl>
                        <FormItem className="min-w-[250px]">
                          <PaymentSelect
                            value={field.value}
                            onChange={(value) => field.onChange(value)}
                            options={paymentMethods}
                          />
                        </FormItem>
                      </FormControl>
                    </FormItem>
                  )}
                />
              </li>
              {totalAmountSum > 0 && (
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
          <Button intent="outline" type="submit">
            Save & Add New
          </Button>
          <div className="flex">
            <Button
              className="rounded-tr-none rounded-br-none"
              intent="primary"
              type="submit"
            >
              Save Sales Invoice
            </Button>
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
const taxTypes = [
  { label: "None", value: "none" },
  // { label: "Exempt", value: "exempt" },
  { label: "VAT 0%", value: "0" },
  { label: "VAT 13%", value: "13" },
];
const dueDates = [
  { label: "None", value: "none" },
  { label: "7 Days", value: "7" },
  { label: "15 Days", value: "15" },
  { label: "30 Days", value: "30" },
  { label: "45 Days", value: "45" },
  { label: "60 Days", value: "60" },
  { label: "Custom", value: "custom" },
];
export { CreateSalesForm };
