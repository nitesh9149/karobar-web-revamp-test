import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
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
import { useCreateOrUpdatePartyCategory } from "@/features/parties/queries-mutations";
import { useToast } from "@/hooks/use-toast";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

import { useTranslation } from "@/lib/next-i18next";

const CategoryDialogContent = ({ title, children }) => {
  const { t } = useTranslation();
  return (
    <DialogContentBordered className="max-w-[400px]" title={title}>
      {children}
    </DialogContentBordered>
  );
};

const AddCategoryForm = ({
  idx,
  name,
  editMode = false,
  afterSuccess,
  ...props
}) => {
  const { toast } = useToast();
  const { t } = useTranslation();

  const createOrUpdatePartyCategoryMutation = useCreateOrUpdatePartyCategory(
    editMode,
    {
      onSuccess: () => {
        afterSuccess();
        toast({
          title: t(
            editMode
              ? "partyCategoryUpdatedSuccessfully"
              : "partyCategoryAddedSuccessfully",
          ),
        });
      },

      onError: (error) => {
        const message = error?.response?.data?.detail?.name?.[0];
        if (message) {
          form.setError("name", { type: "custom", message });
        }
      },
    },
  );

  const form = useForm({
    resolver: zodResolver(
      z.object({
        name: z.string().min(1, { message: t("categoryNameIsRequired") }),
      }),
    ),
    defaultValues: {
      name: name || "",
    },
  });

  function onSubmit(values) {
    const payload = { name: values.name };

    if (editMode) {
      payload.idx = idx;
    }
    createOrUpdatePartyCategoryMutation.mutate(payload);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <FormField
            control={form.control}
            name="name"
            render={({ field }) => (
              <FormItem>
                <FormLabel>{t("categoryName")}</FormLabel>
                <FormControl>
                  <Input
                    maxLength="100"
                    intent="transparent"
                    placeholder={t("enterCategoryName")}
                    {...field}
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
            disabledAndLoading={createOrUpdatePartyCategoryMutation.isPending}
          >
            {t(editMode ? "update" : "save")}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

export { CategoryDialogContent, AddCategoryForm };
