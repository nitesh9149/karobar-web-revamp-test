import { PlusIcon, VerticalDotIcon } from "@/components/icons";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogFooterBordered,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuGroup,
  DropdownMenuIcon,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { useToast } from "@/hooks/use-toast";
import { useCreateOrUpdateInventoryUnit } from "@/query-mutations/inventory-units";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useTranslation } from "next-i18next";

function UnitFormContent({ title, children }) {
  const { t } = useTranslation();
  return (
    <DialogContentBordered title={t(title)}>{children}</DialogContentBordered>
  );
}

function UnitForm({ unitDetails, isEditMode, onClose, ...props }) {
  const { toast } = useToast();
  const { t } = useTranslation();

  const form = useForm({
    resolver: zodResolver(
      z.object({
        name: z.string().min(1, { message: t("pleaseEnterUnitName") }),
        short: z.string().min(1, { message: t("pleaseEnterShortUnitName") }),
      }),
    ),
    defaultValues: {
      name: unitDetails?.name || "",
      short: unitDetails?.short || "",
    },
  });

  const createOrUpdateUnitMutation = useCreateOrUpdateInventoryUnit({
    isEditMode,
    unitId: isEditMode ? unitDetails?.idx : null,
    onSuccess: () => {
      onClose();
      toast({
        title: t(
          isEditMode ? "unitUpdatedSuccessfully" : "unitAddedSuccessfully",
        ),
      });
    },
    onError: ({ response }) => {
      const errorObj = response?.data?.detail;
      for (let key of Object.keys(errorObj)) {
        form.setError(key, {
          type: "custom",
          message: errorObj[key][0],
        });
      }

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

  function onSubmit(values) {
    createOrUpdateUnitMutation.mutate(values);
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <div className="flex flex-col gap-y-6">
          <FormField
            name="name"
            control={form.control}
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("unitName")}</FormLabel>
                <FormControl>
                  <Input
                    placeholder="eg. Kilogram"
                    intent="transparent"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <FormField
            name="short"
            control={form.control}
            render={({ field: { value, onChange, ...rest } }) => (
              <FormItem>
                <FormLabel>{t("shortUnitName")}</FormLabel>
                <FormControl>
                  <Input
                    placeholder="eg. Kg"
                    intent="transparent"
                    onChange={(e) => {
                      const value = e.target.value;
                      if (value?.length <= 5) {
                        onChange(value);
                      }
                    }}
                    value={value}
                    {...rest}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
        </div>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader
            disabledAndLoading={createOrUpdateUnitMutation.isPending}
            type="submit"
            className="capitalize"
            intent="primary"
          >
            {t(isEditMode ? "updateUnit" : "addUnit")}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
}

export { UnitForm, UnitFormContent };
