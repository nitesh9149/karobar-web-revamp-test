import { PlusIcon } from "@/components/icons";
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
import { Input } from "@/components/ui/input";
import { useAddOrDeletePrefix } from "@/features/transaction/queries-mutations";
import { useToast } from "@/hooks/use-toast";
import { useTranslation } from "@/lib/next-i18next";
import { useBusinessStore } from "@/stores/business";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const PrefixDialogContent = ({ title, children }) => {
  return (
    <DialogContentBordered className="max-w-[432px]" title={title}>
      {children}
    </DialogContentBordered>
  );
};

const PrefixForm = ({ type, onClose, ...props }) => {
  const { toast } = useToast();
  const { t } = useTranslation();

  const prefixSchema = usePrefixSchema();

  const form = useForm({
    resolver: zodResolver(prefixSchema),
    defaultValues: {
      prefix: "",
    },
  });

  const createOrUpdatePrefixMutation = useAddOrDeletePrefix({
    onSuccess: () => {
      toast({
        title: t("prefixAddedSuccessfully"),
      });
      onClose();
      return;
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      form.setError(
        "prefix",
        {
          type: "custom",
          message: errorObj["prefix"][0],
        },
        { shouldFocus: true },
      );

      const message =
        errorObj?.non_field_errors?.[0] ?? errorObj?.field_errors?.[0];

      if (message) {
        toast({
          intent: "destructiveOutline",
          title: message || t("somethingWentWrong"),
        });
      }
    },
  });

  const business = useBusinessStore((state) => state.business);
  const onSubmit = (values) => {
    const payload = { ...values, transaction_type: type };
    const firstFourLettersOfBusinessIdx = business?.idx
      ?.slice(0, 4)
      .toLowerCase();
    if (firstFourLettersOfBusinessIdx === payload.prefix.toLowerCase()) {
      form.setError(
        "prefix",
        {
          type: "custom",
          message: "Cannot create prefix of this name.",
        },
        { shouldFocus: true },
      );
      return;
    } else {
      createOrUpdatePrefixMutation.mutate(payload);
    }
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <FormField
            control={form.control}
            name="prefix"
            render={({ field: { value, onChange, ...rest } }) => (
              <FormItem>
                <FormLabel>{t("prefix")}</FormLabel>
                <FormControl>
                  <Input
                    intent="transparent"
                    placeholder="egInv"
                    maxLength="120"
                    value={value}
                    onChange={(e) => {
                      let text = e.target.value;
                      // accepts only alphanumberic values
                      text = text.replace(/[-\s]/g, "");
                      onChange(text);
                    }}
                    {...rest}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader
            type="submit"
            disabledAndLoading={createOrUpdatePrefixMutation.isPending}
          >
            {t("save")}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

function usePrefixSchema() {
  const { t } = useTranslation();
  return z
    .object({
      prefix: z
        .string()
        .min(1, { message: t("prefixIsRequired") })
        .max(15, {
          message: t("prefixCannotExceedCharactersFill", { max: 15 }),
        }),
    })
    .refine((data) => data.prefix.toLowerCase() !== "none", {
      message: t("noneCannotBePrefix"),
      path: ["prefix"], // path of error
    });
}

const AddPrefixDialog = ({ type }) => {
  const { t } = useTranslation();
  const [isPrefixDialogOpen, setPrefixDialogOpen] = useState(false);
  return (
    <Dialog open={isPrefixDialogOpen} onOpenChange={setPrefixDialogOpen}>
      <DialogTrigger asChild>
        <Button size="2" iconStart={PlusIcon}>
          {t("addNewPrefix")}
        </Button>
      </DialogTrigger>
      <PrefixDialogContent title="createNewPrefix">
        <PrefixForm type={type} onClose={() => setPrefixDialogOpen(false)} />
      </PrefixDialogContent>
    </Dialog>
  );
};

export { PrefixDialogContent, PrefixForm, AddPrefixDialog };
