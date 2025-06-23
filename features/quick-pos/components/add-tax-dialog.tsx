import { TrashIconRed } from "@/components/icons";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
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
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useBusinessStore } from "@/stores/business";
import { sub } from "date-fns";
import { useEffect, useState } from "react";
import { useForm } from "react-hook-form";
import { useShallow } from "zustand/react/shallow";

const AddTaxDialog = ({ children, action = ({}) => {}, form }) => {
  const [open, setOpen] = useState(false);
  const { taxRate } = useBusinessStore(
    useShallow((state) => {
      return {
        taxRate: state.settings.taxRate,
      };
    }),
  );

  const subtotal = 2000; // This should be replaced with the actual subtotal value from your form or state
  const formTax = useForm({
    defaultValues: {
      tax: {
        taxPercent: Object.keys(taxRate[0])[0] || "",
        taxAmount: null,
      },
    },
  });

  const discountAmount = form.getValues("discount").discountAmount || 0;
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
    }
  }, [discountAmount, taxPercent, setValue, subtotal, open]);

  function removeField() {
    formTax.reset({
      tax: {
        taxPercent: "",
        taxAmount: "",
      },
    });
  }
  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) {
          formTax.reset({
            tax: {
              taxPercent: Object.keys(taxRate[0])[0] || "",
              taxAmount: null,
            },
          });
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered title="Apply Tax" className="max-w-[480px]">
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
                      Tax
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
                                taxAmount:
                                  textPercentValue === "None"
                                    ? 0
                                    : subtotal *
                                      (Number(textPercentValue) / 100),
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
                              <SelectValue placeholder="Select Tax" />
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
              <DialogFooterBordered className="justify-between">
                <Button
                  onClick={removeField}
                  iconStart={TrashIconRed}
                  intent="ghost"
                  className="text-error"
                >
                  Remove
                </Button>
                <div className="flex items-center gap-3">
                  <DialogClose asChild>
                    <Button intent="outline">Cancel</Button>
                  </DialogClose>

                  <Button type="submit">Apply Tax</Button>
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
