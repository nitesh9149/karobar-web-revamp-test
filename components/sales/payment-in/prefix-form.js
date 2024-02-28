"use client";
import { TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { DialogFooter } from "@/components/ui/dialog";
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

const prefixSchema = z.object({
  prefix: z.string().min(1, { message: "Prefix is Required" }),
  startingSerialNumber: z
    .string()
    .min(1, { message: "Starting Serial Number is Required" }),
});

export const PrefixForm = ({ mode = "Add", prefix, onClose }) => {
  const form = useForm({
    resolver: zodResolver(prefixSchema),
    defaultValues: {
      prefix: prefix || "",
    },
  });

  function onSubmit(values) {
    console.log(values);
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-">
        <div className="py-4 px-6 space-y-3">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <FormField
              control={form.control}
              name="prefix"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Prefix</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Prefix" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="startingSerialNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Starting Serial Number</FormLabel>
                  <FormControl>
                    <Input placeholder="Enter Serial Number" {...field} />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
          <Button
            intent="plainError"
            iconStart={TrashIcon}
            className="text-error hover:bg-transparent"
          >
            Remove Prefix
          </Button>
        </div>
        <DialogFooter className="border-t-2 border-t-soft gap-4 py-4 px-6">
          <Button type="submit">{mode === "edit" ? "Update" : "Save"}</Button>
        </DialogFooter>
      </form>
    </Form>
  );
};
