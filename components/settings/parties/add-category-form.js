"use client";
import { AlertDialogFooter } from "@/components/ui/alert-dialog";
import { Button } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";

const customFieldSchema = z.object({
  name: z
    .string({ required_error: "Category Name is required" })
    .min(3, { message: "Category Name must be atleast 3 characters long" }),
});

export const AddCategoryForm = ({ mode, category }) => {
  const form = useForm({
    resolver: zodResolver(customFieldSchema),
    defaultValues: {
      name: category?.name || "",
    },
  });

  function onSubmit(values) {
    console.log(values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="px-6 py-5">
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
        </div>
        <DialogFooter className="border-t-2 border-t-soft gap-4 py-4 px-6">
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button type="submit">{mode === "edit" ? "Update" : "Save"}</Button>
        </DialogFooter>
      </form>
    </Form>
  );
};
