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
import { useToast } from "@/hooks/use-toast";
import { useCreateOrUpdateInventoryCategory } from "@/query-mutations/inventory-categories";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useTranslation } from "next-i18next";

const CategoryDialogContent = ({ title, leadingNode, children }) => {
  return (
    <DialogContentBordered
      className="max-w-[400px]"
      title={title}
      leadingNode={leadingNode}
    >
      {children}
    </DialogContentBordered>
  );
};

const AddEditCategoryForm = ({
  afterSuccess,
  isEditMode,
  category,
  ...props
}) => {
  const { toast } = useToast();
  const { t } = useTranslation();

  const createOrUpdateCategoryMutation = useCreateOrUpdateInventoryCategory({
    isEditMode,
    onSuccess: (data) => {
      afterSuccess();
      toast({
        title: t(
          isEditMode
            ? "categoryAddedSuccessfully"
            : "categoryUpdatedSuccessfully",
        ),
      });
    },

    onError: (error) => {
      form.setError("name", {
        message:
          error?.response?.data?.detail?.name?.[0] ||
          error?.response?.data?.detail,
        type: "custom",
      });
    },
  });

  const form = useForm({
    resolver: zodResolver(
      z.object({
        name: z.string().min(1, { message: t("categoryNameIsRequired") }),
      }),
    ),
    defaultValues: {
      name: category?.name || "",
    },
  });

  function onSubmit(values) {
    const payload = { name: values.name };
    if (isEditMode) {
      payload.idx = category?.idx;
    }
    createOrUpdateCategoryMutation.mutate(payload);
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
            disabledAndLoading={createOrUpdateCategoryMutation.isPending}
          >
            {t(isEditMode ? "updateCategory" : "saveCategory")}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

export { CategoryDialogContent, AddEditCategoryForm };
