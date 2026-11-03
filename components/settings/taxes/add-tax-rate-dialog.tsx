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
import { toast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import { z } from "zod";

type TaxRateFormValues = {
  name: string;
  rate: string;
};

const TAX_RATE_NAME_MAX_LENGTH = 100;
const TAX_RATE_MAX_PERCENTAGE = 1000;

const apiFieldToFormField: Record<string, keyof TaxRateFormValues> = {
  tax_name: "name",
  tax_percentage: "rate",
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
    onError: (error) => {
      const detail = error?.response?.data?.detail;
      if (typeof detail !== "object" || detail === null) return;

      let unmappedMessage: string | undefined;
      Object.entries(detail).forEach(([apiField, messages]) => {
        const message = [messages].flat()[0];
        if (typeof message !== "string") return;

        const formField = apiFieldToFormField[apiField];
        if (formField) {
          form.setError(formField, { message }, { shouldFocus: true });
        } else {
          unmappedMessage ??= message;
        }
      });

      // errors not tied to an input (e.g. non_field_errors) still need surfacing
      if (unmappedMessage) {
        toast({ intent: "destructiveOutline", title: unmappedMessage });
      }
    },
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
                    maxLength={TAX_RATE_NAME_MAX_LENGTH}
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
      .max(TAX_RATE_NAME_MAX_LENGTH, {
        message: t("taxRateNameCannotExceedCharactersFill", {
          max: TAX_RATE_NAME_MAX_LENGTH,
        }),
      }),
    rate: z
      .string()
      .min(1, { message: t("rateIsRequired") })
      .refine((value) => Number(value) <= TAX_RATE_MAX_PERCENTAGE, {
        message: t("rateCannotExceedMaxFill", {
          max: TAX_RATE_MAX_PERCENTAGE,
        }),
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
