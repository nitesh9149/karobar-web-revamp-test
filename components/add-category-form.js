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
import { useCreateOrUpdatePartyCategory } from "@/query-mutations/parties";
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

const AddCategoryForm = ({ afterSuccess, mode, idx, name, ...props }) => {
  const { toast } = useToast();
  const isEditMode = mode === "edit";

  const createOrUpdatePartyCategoryMutation = useCreateOrUpdatePartyCategory({
    mode,
    onSuccess: (data) => {
      afterSuccess();
      toast({
        title: `Party Category ${
          isEditMode ? "Updated" : "Added"
        } Successfully`,
      });
    },
    onError: (error) => {
      console.log({ error });
      form.setError("name", {
        message: error?.response?.data?.detail?.name?.[0],
        type: "custom",
      });
    },
  });

  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: name || "",
    },
  });

  function onSubmit(values) {
    const payload = { name: values.name };
    if (isEditMode) {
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
                <FormLabel>Category Name</FormLabel>
                <FormControl>
                  <Input
                    intent="transparent"
                    placeholder="Enter category Name"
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
            disabledAndLoading={createOrUpdatePartyCategoryMutation.isPending}
          >
            {isEditMode ? "Update" : "Save"}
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
