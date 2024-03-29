"use client";
import React from "react";
import {
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "../ui/dialog";
import { Button } from "../ui/button";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { Checkbox } from "../ui/checkbox";
import { z } from "zod";

const EditPermissionsDialogContent = ({ title, leadingNode, children }) => {
  return (
    <DialogContentBordered
      className="max-w-[1080px]"
      title={title}
      leadingNode={leadingNode}
    >
      {children}
    </DialogContentBordered>
  );
};

const EditPermissionsForm = ({ ...props }) => {
  const form = useForm({
    resolver: zodResolver(EditPermissionsSchema),
    defaultValues: {
      permissions: ["add", "view", "delete"],
    },
  });

  const onSubmit = (values) => {
    console.log("val", values);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-[1px] bg-surface-disabled overflow-hidden">
            {new Array(6).fill().map((_, i) => (
              <div key={i} className="bg-secondary py-6 px-8">
                <FormField
                  control={form.control}
                  name="permissions"
                  render={({ field }) => (
                    <FormItem className="gap-0">
                      <div
                        className="flex gap-3 gap-y-0
                       items-center py-2"
                      >
                        <FormControl>
                          <Checkbox
                            aria-description="Grant All Permissions of Parties"
                            checked={
                              field?.value?.length === permissions.length
                            }
                            onCheckedChange={(checked) =>
                              checked
                                ? field.onChange(
                                    permissions.map((p) => p.value)
                                  )
                                : field.onChange([])
                            }
                          />
                        </FormControl>
                        <FormLabel className="text-16 font-semibold">
                          Parties
                        </FormLabel>
                      </div>
                      {permissions.map((item) => (
                        <FormField
                          key={item.value}
                          control={form.control}
                          name="permissions"
                          render={({ field }) => {
                            return (
                              <FormItem
                                key={item.value}
                                className="flex-row items-center gap-3 py-2"
                              >
                                <FormControl>
                                  <Checkbox
                                    checked={field.value?.includes(item.value)}
                                    aria-description={`Grant ${item.label} Parties Permission`}
                                    onCheckedChange={(checked) => {
                                      return checked
                                        ? field.onChange([
                                            ...field.value,
                                            item.value,
                                          ])
                                        : field.onChange(
                                            field.value?.filter(
                                              (value) => value !== item.value
                                            )
                                          );
                                    }}
                                  />
                                </FormControl>
                                <FormLabel className="text-16 font-normal">
                                  {item.label}
                                </FormLabel>
                              </FormItem>
                            );
                          }}
                        />
                      ))}
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            ))}
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button type="submit">Save Permission</Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const permissions = [
  { label: "Add", value: "add", permission: true },
  { label: "View", value: "view", permission: true },
  { label: "Edit", value: "edit", permission: false },
  { label: "Delete", value: "delete", permission: true },
];

const EditPermissionsSchema = z.object({
  permissions: z
    .array(z.string())
    .refine((value) => value.some((item) => item), {
      message: "You have to select at least one permission.",
    }),
});

export { EditPermissionsDialogContent, EditPermissionsForm };
