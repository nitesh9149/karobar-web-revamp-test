"use client";
import { Button } from "@/components/ui/button";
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

const AddCategoryForm = ({ mode, category, ...props }) => {
  const form = useForm({
    resolver: zodResolver(categorySchema),
    defaultValues: {
      name: category?.name || "",
    },
  });

  function onSubmit(values) {
    console.log(values);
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
        <DialogFooterBordered className="gap-4">
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button type="submit">{mode === "edit" ? "Update" : "Save"}</Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const categorySchema = z.object({
  name: z
    .string({ required_error: "Category Name is required" })
    .min(3, { message: "Category Name must be atleast 3 characters long" }),
});

export { CategoryDialogContent, AddCategoryForm };
