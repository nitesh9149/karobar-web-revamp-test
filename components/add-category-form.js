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
  useCreatePartyCategory,
  useUpdatePartyCategory,
} from "@/query-mutations/parties";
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

  const onError = (error) => {
    console.log({ error });
    form.setError("name", {
      message: error?.response?.data?.detail?.name?.[0],
      type: "custom",
    });
  };

  const onSuccess = (data) => {
    afterSuccess();
    toast({
      title: `Party Category ${
        mode === "edit" ? "Updated" : "Added"
      } Successfully`,
    });
  };

  const createPartyCategoryMutation = useCreatePartyCategory({
    onSuccess,
    onError,
  });

  const editPartyCategoryMutation = useUpdatePartyCategory({
    onSuccess,
    onError,
  });

  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: name || "",
    },
  });

  function onSubmit(values) {
    const payload = { name: values.name };

    if (mode === "edit") {
      payload.idx = idx;
    }
    mutation.mutate(payload);
  }

  const mutation =
    mode === "edit" ? editPartyCategoryMutation : createPartyCategoryMutation;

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
            disabledAndLoading={mutation.isPending}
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
