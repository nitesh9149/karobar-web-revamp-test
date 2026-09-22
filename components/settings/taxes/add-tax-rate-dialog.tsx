import React, { useState } from "react";
import { InfoIconBlueFilled, PlusIcon } from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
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
import { useTranslation } from "@/lib/next-i18next";
import { useAddItemWiseTax } from "@/features/business/queries-mutations";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

type TaxRateFormValues = {
  name: string;
  rate: string;
};

const TaxRateForm = ({
  onClose,
  ...props
}: { onClose: () => void } & React.ComponentPropsWithoutRef<"form">) => {
  const { t } = useTranslation();

  const taxRateSchema = useTaxRateSchema();

  const form = useForm<TaxRateFormValues>({
    resolver: zodResolver(taxRateSchema),
    defaultValues: {
      name: "",
      rate: "",
    },
  });

  const { mutate: addItemWiseTax, isPending } = useAddItemWiseTax({
    onSuccess: onClose,
  });

  const onSubmit = (values: TaxRateFormValues) => {
    addItemWiseTax({
      tax_name: values.name.trim(),
      tax_percentage: values.rate,
    });
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea className="space-y-4">
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("taxRateName")}</FormLabel>
                <FormControl>
                  <Input
                    intent="transparent"
                    placeholder="egVatThirteenPercent"
                    maxLength={120}
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            control={form.control}
            name="rate"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("ratePercentLabel")}</FormLabel>
                <FormControl>
                  <PositiveDecimalInput
                    decimalPlace={2}
                    intent="transparent"
                    placeholder="egThirteen"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div
            role="note"
            className="flex items-start gap-2 p-3 rounded-4 bg-surface-info text-info-hover font-medium"
          >
            <span aria-hidden className="flex-shrink-0">
              <InfoIconBlueFilled />
            </span>
            <span>{t("reviewTaxRateBeforeSavingNote")}</span>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader type="submit" disabledAndLoading={isPending}>
            {t("save")}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

function useTaxRateSchema() {
  const { t } = useTranslation();
  return z.object({
    name: z
      .string()
      .trim()
      .min(1, { message: t("taxRateNameIsRequired") })
      .max(120, {
        message: t("taxRateNameCannotExceedCharactersFill", { max: 120 }),
      }),
    rate: z
      .string()
      .min(1, { message: t("rateIsRequired") })
      .refine((value) => Number(value) <= 100, {
        message: t("rateCannotExceedHundred"),
      }),
  });
}

const AddTaxRateDialog = () => {
  const { t } = useTranslation();
  const [isTaxRateDialogOpen, setTaxRateDialogOpen] = useState(false);

  return (
    <Dialog open={isTaxRateDialogOpen} onOpenChange={setTaxRateDialogOpen}>
      <DialogTrigger asChild>
        <Button size="2" iconStart={PlusIcon}>
          {t("addRate")}
        </Button>
      </DialogTrigger>
      <DialogContentBordered className="max-w-[432px]" title="addTaxRate">
        <TaxRateForm onClose={() => setTaxRateDialogOpen(false)} />
      </DialogContentBordered>
    </Dialog>
  );
};

export { AddTaxRateDialog, TaxRateForm };
export type { TaxRateFormValues };
