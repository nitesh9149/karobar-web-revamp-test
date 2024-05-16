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
import {
  useCreateExpenseCategory,
  useUpdateExpenseCategory,
} from "@/query-mutations/expense";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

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

const AddCategoryForm = ({ mode, category, onCategoryCreate, ...props }) => {
  const { toast } = useToast();
  const onError = (error) => {
    toast({
      intent: "destructiveOutline",
      title:
        error?.response?.data?.detail.name[0] ||
        error?.response?.data?.detail ||
        "Something Went Wrong",
    });
  };

  const onSuccess = (data) => {
    onCategoryCreate();
    toast({
      intent: "successOutline",
      title:
        mode == "add"
          ? "Category added successfullly!"
          : "Category updated successfullly!",
    });
  };

  const createExpenseCategoryMutation = useCreateExpenseCategory({
    onSuccess,
    onError,
  });
  const editExpenseCategoryMutation = useUpdateExpenseCategory({
    onSuccess,
    onError,
  });
  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name || "",
    },
  });
  const mutation =
    mode === "edit"
      ? editExpenseCategoryMutation
      : createExpenseCategoryMutation;
  function onSubmit(data) {
    data.type = category.type;
    if (mode === "edit") {
      data.idx = category?.idx;
    }
    mutation.mutate(data);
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
                  <Input placeholder="Enter category Name" {...field} />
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
              createExpenseCategoryMutation?.isPending ||
              editExpenseCategoryMutation?.isPending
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

export { CategoryDialogContent, AddCategoryForm };
