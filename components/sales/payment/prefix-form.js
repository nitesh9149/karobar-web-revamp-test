"use client";
import { TrashIcon } from "@/components/icons";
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
import { Input, PositiveDecimalInput } from "@/components/ui/input";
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

const getPrefixAndSerialNumber = (receiptNum) => {
  if (!receiptNum) return ["", ""];
  const prefixAndSerial = receiptNum?.split("-");
  const prefix = prefixAndSerial?.length > 1 ? prefixAndSerial[0] : "";
  const serialNumber =
    prefixAndSerial?.length < 2 ? prefixAndSerial[0] : prefixAndSerial[1] || "";
  return [prefix, serialNumber];
};

const PrefixForm = ({ mode = "Add", value, onChange, onClose, ...props }) => {
  const [prefix, serialNumber] = getPrefixAndSerialNumber(value);
  const form = useForm({
    resolver: zodResolver(prefixSchema),
    defaultValues: {
      prefix: prefix || "",
      startingSerialNumber: serialNumber || "",
    },
  });

  function onSubmit(values) {
    let { prefix, startingSerialNumber } = values;
    prefix = prefix.trim();
    if (!prefix) {
      form.setError(
        "prefix",
        {
          type: "custom",
          message: "Prefix is Required",
        },
        { shouldFocus: true }
      );
      return;
    }
    onChange(`${prefix}-${startingSerialNumber}`);
    onClose();
  }

  return (
    <Form {...form}>
      <form
        onSubmit={(e) => {
          e.preventDefault();
          e.stopPropagation();
          form.handleSubmit(onSubmit)(e);
        }}
        {...props}
      >
        <DialogContentBorderedScrollableArea>
          <div className="space-y-3">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <FormField
                control={form.control}
                name="prefix"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormLabel>Prefix</FormLabel>
                    <FormControl>
                      <Input
                        intent="transparent"
                        placeholder="Enter Prefix"
                        maxLength="120"
                        value={value}
                        onChange={(e) => {
                          let text = e.target.value;
                          // does not accept / and - charcters
                          text = text.replace(/-/g, "");
                          onChange(text);
                        }}
                        {...rest}
                      />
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
                      <PositiveDecimalInput
                        intent="transparent"
                        placeholder="Enter Serial Number"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <DialogClose asChild>
              <Button
                intent="plainError"
                iconStart={TrashIcon}
                className="hover:bg-transparent px-0"
                onClick={() => {
                  onChange(serialNumber || "");
                }}
              >
                Remove Prefix
              </Button>
            </DialogClose>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <Button type="submit">{mode === "edit" ? "Update" : "Save"}</Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const prefixSchema = z
  .object({
    prefix: z.string().min(1, { message: "Prefix is Required" }),
    startingSerialNumber: z
      .string()
      .min(1, { message: "Serial No is Required" }),
  })
  .refine(
    (data) =>
      data.prefix.length + data.startingSerialNumber.toString().length <= 120,
    {
      message: "Prefix should not exceed 120 characters",
      path: ["prefix"], // path of error
    }
  );

export { PrefixDialogContent, PrefixForm, getPrefixAndSerialNumber };
