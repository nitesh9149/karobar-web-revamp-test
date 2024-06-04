"use client";
import { PlusIcon, TrashIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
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
import { IconButton } from "@/components/ui/icon-button";
import { Input } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { useFieldArray, useForm } from "react-hook-form";
import { z } from "zod";
import { BodyMd, HeadingLg } from "../ui/typography";

const AddSerialNumberDialogContent = ({ title, children }) => {
  const [showSerialDialog, setShowSerialDialog] = useState(false);
  return (
    <DialogContentBordered className="max-w-[500px]" title={title}>
      {!showSerialDialog ? (
        <div className="flex pb-6 flex-col items-center">
          <figure className="w-[226px] aspect-square "></figure>
          <div className="text-center space-y-1.5">
            <HeadingLg>Ready to Add Your Products?</HeadingLg>
            <BodyMd>You can do it by typing it manually.</BodyMd>
          </div>
          <div className="mt-6 flex gap-x-3 justify-center">
            <Button size="2" intent="outline">
              Cancel
            </Button>
            <Button
              size="2"
              iconStart={PlusIcon}
              onClick={() => setShowSerialDialog(true)}
            >
              Add Manually
            </Button>
          </div>
        </div>
      ) : (
        children
      )}
    </DialogContentBordered>
  );
};

const AddSerialNumberForm = ({ onChange, onClose, mode = "add", ...props }) => {
  const form = useForm({
    resolver: zodResolver(serialNumberSchema),
    defaultValues: {
      numbers: [{ number: "" }],
    },
    mode: "onSubmit",
  });

  const { fields, append, remove } = useFieldArray({
    name: "numbers",
    control: form.control,
  });

  function onSubmit(values) {
    return console.log("form-val", values);
    if (mode === "add") {
      onChange(values);
      onClose();
    }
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
          <div className="space-y-4">
            <div className="flex items-center justify-between p-4 rounded-4 text-16 font-normal bg-tertiary">
              <h3 className="text-default-secondary">Opening Stock</h3>
              <h3 className="font-medium text-primary-hover">
                {fields.length} Pcs
              </h3>
            </div>
            {fields.map((field, index) => (
              <div
                key={field.id}
                className="w-full flex items-start justify-start gap-2"
              >
                <div className="grow">
                  <FormField
                    control={form.control}
                    name={`numbers[${index}].number`}
                    className="w-full"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel className="sr-only">Serial Number</FormLabel>
                        <FormControl>
                          <Input
                            placeholder="Enter Serial number"
                            intent="transparent"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <IconButton
                  label="Delete"
                  aria-describedby={`Delete Serial Number in Position ${
                    index + 1
                  }`}
                  intent="neutralOutline"
                  size="4"
                  className="size-11 text-icon-error hover:text-icon-error grow-0"
                  onClick={() => remove(index)}
                >
                  <TrashIcon />
                </IconButton>
              </div>
            ))}
            <Button
              intent="plain"
              iconStart={PlusIcon}
              onClick={() => append({ number: "" })}
            >
              Add More Serial No.
            </Button>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button type="submit">Save</Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};
const serialNumberSchema = z.object({
  numbers: z
    .array(
      z.object({
        number: z
          .string()
          .min(1, { message: "Serial number cannot be empty!" }),
      })
    )
    .superRefine((items, ctx) => {
      const uniqueValues = new Map();
      items.forEach((item, idx) => {
        const firstAppearanceIndex = uniqueValues.get(item.number);
        if (firstAppearanceIndex !== undefined) {
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Serial Number Already in Use. Enter Different One.",
            path: [idx, "number"],
          });
          ctx.addIssue({
            code: z.ZodIssueCode.custom,
            message: "Serial Number Already in Use",
            path: [firstAppearanceIndex, "number"],
          });
          return;
        }
        uniqueValues.set(item.number, idx);
      });
    }),
});

export { AddSerialNumberDialogContent, AddSerialNumberForm };
