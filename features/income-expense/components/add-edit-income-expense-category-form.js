"use client";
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
import { useCreateOrUpdateIncomeExpenseCategory } from "@/features/income-expense/queries-mutations";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { useTranslation } from "@/lib/next-i18next";

const CategoryDialogContent = ({ title, leadingNode, children }) => {
  const { t } = useTranslation();
  return (
    <DialogContentBordered
      className="max-w-[500px]"
      title={t(title)}
      leadingNode={leadingNode}
    >
      {children}
    </DialogContentBordered>
  );
};

const AddEditCategoryForm = ({
  mode,
  category,
  onCategoryCreate,
  ...props
}) => {
  const { toast } = useToast();

  const createOrUpdateExpenseCategoryMutation =
    useCreateOrUpdateIncomeExpenseCategory({
      mode,
      onSuccess: () => {
        onCategoryCreate();
        toast({
          intent: "successOutline",
          title:
            mode == "add"
              ? "Category added successfully!"
              : "Category updated successfully!",
        });
      },
      onError: (error) => {
        form.setError(
          "name",
          {
            message: error?.response?.data?.detail?.name?.[0],
            type: "custom",
          },
          { shouldFocus: true },
        );
      },
    });
  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name || "",
    },
  });
  function onSubmit(data) {
    data.type = category.type;
    if (mode === "edit") {
      data.idx = category?.idx;
    }
    createOrUpdateExpenseCategoryMutation.mutate(data);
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
                <FormLabel>Category Name</FormLabel>
                <FormControl>
                  <Input
                    intent="transparent"
                    placeholder="Enter Category Name"
                    maxLength="100"
                    autoFocus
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
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <ButtonWithLoader
            disabledAndLoading={
              createOrUpdateExpenseCategoryMutation?.isPending
            }
            type="submit"
          >
            {mode === "edit" ? "Update" : "Save"}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const categorySchema = z.object({
  name: z.string().min(1, { message: "Category Name is required" }),
});

export { CategoryDialogContent, AddEditCategoryForm };
