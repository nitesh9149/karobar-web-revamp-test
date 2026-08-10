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
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useTranslation } from "@/lib/next-i18next";
import { cn } from "@/utils";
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

  const formTax = useForm({
    defaultValues: {
      tax: {
        taxPercent: isEditMode
          ? tax?.taxPercent
          : Object.keys(taxRate[0])[0] || "",
        taxAmount: tax?.taxAmount || 0,
      },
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
            tax: {
              taxPercent: isEditMode
                ? tax?.taxPercent
                : Object.keys(taxRate[0])[0] || "",
              taxAmount: tax?.taxAmount || 0,
            },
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
                          value={value.taxPercent}
                          onValueChange={(textPercentValue) => {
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
                              });
                            }
                          }}
                        >
                          <FormControl>
                            <SelectTrigger
                              className="flex-shrink-0"
                              size="2"
                              intent="transparent"
                            >
                              <SelectValue placeholder={t("selectTax")} />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {taxRate.map((item) => (
                              <SelectItemWithItemText
                                key={Object.keys(item)[0]}
                                value={Object.keys(item)[0]}
                              >
                                {item[Object.keys(item)[0]]}
                              </SelectItemWithItemText>
                            ))}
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
