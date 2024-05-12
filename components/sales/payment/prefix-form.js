"use client";
import { TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooter,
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

const PrefixDialogContent = ({ title, leadingNode, children }) => {
  return (
    <DialogContentBordered
      className="max-w-[500px]"
      title={title}
      leadingNode={leadingNode}
    >
      {children}
    </DialogContentBordered>
  );
};

const PrefixForm = ({
  mode = "Add",
  prefix,
  handlePrefixChange,
  onClose,
  ...props
}) => {
  const form = useForm({
    resolver: zodResolver(prefixSchema),
    defaultValues: {
      prefix: prefix?.prefix || "",
      startingSerialNumber: prefix?.serial || "",
    },
  });

  function onSubmit(values) {
    const { prefix, startingSerialNumber } = values;
    handlePrefixChange(prefix, startingSerialNumber);
    onClose();
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-3">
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
              className="hover:bg-transparent px-0"
              onClick={() => {
                handlePrefixChange("", prefix.serial);
                onClose();
              }}
            >
              Remove Prefix
            </Button>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <Button type="submit">{mode === "edit" ? "Update" : "Save"}</Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const prefixSchema = z.object({
  prefix: z.string().optional(),
  startingSerialNumber: z.coerce
    .number()
    .min(1, { message: "Serial No is Required" }),
});

export { PrefixDialogContent, PrefixForm };
