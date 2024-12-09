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

  const createOrUpdateCategoryMutation = useCreateOrUpdateInventoryCategory({
    isEditMode,
    onSuccess: (data) => {
      afterSuccess();
      toast({
        title: `Category ${isEditMode ? "Updated" : "Added"} Successfully`,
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
    resolver: zodResolver(categorySchema),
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
                <FormLabel>Category Name</FormLabel>
                <FormControl>
                  <Input
                    intent="transparent"
                    placeholder="Enter category name"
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
            type="submit"
            disabledAndLoading={createOrUpdateCategoryMutation.isPending}
          >
            {isEditMode ? "Update Category" : "Save Category"}
          </ButtonWithLoader>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const categorySchema = z.object({
  name: z.string().min(1, { message: "Category name is required" }),
});

export { CategoryDialogContent, AddEditCategoryForm };
