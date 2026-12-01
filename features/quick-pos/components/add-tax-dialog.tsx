import { TrashIconRed } from "@/components/icons";
import { InputWithCurrencyPrefix as InputWithCurrencyPrefixBase } from "@/components/input-with-currency-prefix";
import { Button } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
} from "@/components/ui/form";
import {
  Select,
  SelectContent as SelectContentBase,
  SelectItemWithTruncatedText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/lib/next-i18next";
import {
  cn,
  findTaxRateOptionValue,
  getTaxRateName,
  parseTaxRateOptionValue,
  transformTaxOptions,
} from "@/utils";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";

const InputWithCurrencyPrefix: any = InputWithCurrencyPrefixBase;
const SelectContent: any = SelectContentBase;

const AddTaxDialog = ({
  children,
  action = ({}) => {},
  isEditMode = false,
  tax = { taxPercent: "", taxAmount: 0 },
  taxRate,
  subtotal = 0,
  removeField = () => {},
  discountAmount = 0,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  // the tax is its percent and the name of the rate picked, as rates can
  // repeat ("VAT 100%" and "GST 100%") while names are unique
  const getDefaultTax = () => ({
    taxPercent: isEditMode ? tax?.taxPercent : Object.keys(taxRate[0])[0] || "",
    taxName: isEditMode
      ? ((tax as { taxName?: string })?.taxName ?? "")
      : String(Object.values(taxRate[0])[0] ?? ""),
    taxAmount: tax?.taxAmount || 0,
  });

  const formTax = useForm({
    defaultValues: {
      tax: getDefaultTax(),
    },
  });
  const taxPercent = formTax.watch("tax").taxPercent;

  const { setValue } = formTax;

  function onSubmit(values: { tax: {} }) {
    action(values?.tax || {});
    setOpen(false);
  }

  useEffect(() => {
    if (subtotal) {
      const discountedAmount = subtotal - discountAmount;
      const taxAmount = discountedAmount * (Number(taxPercent) / 100);
      setValue("tax.taxAmount", Number(taxAmount.toFixed(2)));
    } else {
      setValue("tax.taxAmount", 0);
    }
  }, [discountAmount, taxPercent, setValue, subtotal, open]);

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) {
          formTax.reset({
            tax: getDefaultTax(),
          });
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title={`${isEditMode ? "editTax" : "applyTax"}`}
        className="max-w-[480px]"
      >
        <div>
          <Form {...formTax}>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.stopPropagation();
                formTax.handleSubmit(onSubmit)(e);
              }}
            >
              <FormField
                control={formTax.control}
                name="tax"
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <FormLabel className="font-normal text-16 flex-shrink-0">
                      {t("tax")}
                    </FormLabel>

                    <div className="flex items-center gap-2">
                      <FormControl>
                        <Select
                          // the option is picked by percent and name; a tax
                          // with no name shows as the first rate at its
                          // percent
                          value={
                            findTaxRateOptionValue(
                              taxRate,
                              value.taxPercent,
                              value.taxName,
                            ) ?? value.taxPercent
                          }
                          onValueChange={(selectedValue) => {
                            const { taxPercent: textPercentValue, taxName } =
                              parseTaxRateOptionValue(selectedValue);
                            if (discountAmount) {
                              const discountedTotal =
                                subtotal - Number(discountAmount);
                              onChange({
                                taxAmount:
                                  textPercentValue != "None"
                                    ? Number(
                                        (
                                          discountedTotal *
                                          (Number(textPercentValue) / 100)
                                        ).toFixed(2),
                                      )
                                    : "",
                                taxPercent: textPercentValue,
                                taxName,
                              });
                            } else {
                              onChange({
                                taxAmount: Number(
                                  (
                                    subtotal *
                                    (Number(textPercentValue) / 100)
                                  ).toFixed(2),
                                ),
                                taxPercent: textPercentValue,
                                taxName,
                              });
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger
                              // capped so a long rate name truncates
                              className="flex-shrink-0 max-w-48"
                              size="2"
                              intent="transparent"
                              title={
                                getTaxRateName(
                                  taxRate,
                                  value.taxPercent,
                                  value.taxName,
                                ) || undefined
                              }
                            >
                              <SelectValue placeholder={t("selectTax")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent className="max-w-64">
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
                          disabled={true}
                          value={value.taxAmount}
                        />
                      </FormControl>
                    </div>
                  </FormItem>
                )}
              />
              <DialogFooterBordered
                className={cn(isEditMode ? "justify-between" : "justify-end")}
              >
                {isEditMode && (
                  <Button
                    onClick={() => {
                      removeField();
                      setOpen(false);
                    }}
                    iconStart={TrashIconRed}
                    intent="ghost"
                    className="text-error"
                  >
                    {t("remove")}
                  </Button>
                )}
                <div className="flex items-center gap-3">
                  <DialogClose asChild>
                    <Button intent="outline">{t("cancel")}</Button>
                  </DialogClose>

                  <Button type="submit">
                    {isEditMode ? t("updateTax") : t("applyTax")}
                  </Button>
                </div>
              </DialogFooterBordered>
            </form>
          </Form>
        </div>
      </DialogContentBordered>
    </Dialog>
  );
};
export { AddTaxDialog };
