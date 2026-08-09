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
import { PositiveDecimalInput } from "@/components/ui/input";
import { BodyMd } from "@/components/ui/typography";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useTranslation } from "@/lib/next-i18next";
import { cn } from "@/utils";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const InputWithCurrencyPrefix: any = InputWithCurrencyPrefixBase;

const AddDiscountDialog = ({
  children,
  subtotal,
  isEditMode = false,
  action = ({}) => {},
  discount,
}) => {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);
  const currencyFormatter = useCurrencyPositionFormatter();

  const form = useForm({
    resolver: zodResolver(
      z.object({
        discount: z.object({
          discountPercent: z.coerce.number(),
          discountAmount: z.coerce.number(),
        }),
      }),
    ),
    defaultValues: {
      discount: {
        discountPercent: discount?.discountPercent || "",
        discountAmount: discount?.discountAmount || "",
      },
    },
  });

  function removeField() {
    form.reset({
      discount: {
        discountPercent: "",
        discountAmount: "",
      },
    });
    onSubmit({ discount: {} });
  }
  function onSubmit(values: { discount: {} }) {
    action(values?.discount || {});
    form.reset({
      discount: {
        discountPercent: discount?.discountPercent || "",
        discountAmount: discount?.discountAmount || "",
      },
    });
    setOpen(false);
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(value) => {
        setOpen(value);
        if (!value) {
          form.reset({
            discount: {
              discountPercent: discount?.discountPercent || "",
              discountAmount: discount?.discountAmount || "",
            },
          });
        }
      }}
    >
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBordered
        title={`${isEditMode ? "editDiscount" : "applyDiscount"}`}
        className="max-w-[480px]"
      >
        <div>
          <Form {...form}>
            <form
              className="space-y-4"
              onSubmit={(e) => {
                e.stopPropagation();
                form.handleSubmit(onSubmit)(e);
              }}
            >
              <div className="flex justify-between items-center bg-tertiary p-3 rounded-4">
                <BodyMd>{t("totalAmount")}</BodyMd>
                <BodyMd className="font-medium">
                  {currencyFormatter(subtotal)}
                </BodyMd>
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
                          value={value.discountPercent}
                          onChange={(value) => {
                            const discountValue =
                              Number(value) < 100 ? value : 100;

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
                          intent="transparent"
                          value={value.discountAmount}
                          onChange={(value) => {
                            if (subtotal) {
                              let discountPercentValue = value
                                ? Number(((value / subtotal) * 100).toFixed(2))
                                : "";
                              if (Number(discountPercentValue) >= 100) {
                                discountPercentValue = 100;
                                value = subtotal;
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
              <DialogFooterBordered
                className={cn(isEditMode ? "justify-between" : "justify-end")}
              >
                {isEditMode && (
                  <Button
                    onClick={removeField}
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
                    {isEditMode ? t("updateDiscount") : t("applyDiscount")}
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
export { AddDiscountDialog };
