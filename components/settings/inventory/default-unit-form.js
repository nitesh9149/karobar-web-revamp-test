import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input, SelectInput } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { z } from "zod";
import { useForm } from "react-hook-form";
import { Button } from "@/components/ui/button";
import {
  DialogClose,
  DialogContentBorderedScrollableArea,
  DialogFooter,
  DialogFooterBordered,
} from "@/components/ui/dialog";

const defaultUnitSchema = z.object({
  primaryUnit: z.string().min(1, "Primary Unit is required"),
  secondaryUnit: z.string().min(1, "Secondary Unit is Required"),
  conversionRate: z.coerce.number().min(1, "Conversion Rate is Required"),
});

export const DefaultUnitForm = ({ closeDefaultUnitDialog, ...props }) => {
  const form = useForm({
    resolver: zodResolver(defaultUnitSchema),
    defaultValues: {
      primaryUnit: "",
      secondaryUnit: "",
      conversionRate: "",
    },
  });

  function onSubmit(values) {
    console.log("vals", values);
  }

  return (
    <>
      <Form {...form}>
        <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
          <DialogContentBorderedScrollableArea>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="primaryUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Primary Unit</FormLabel>
                    <FormControl>
                      <SelectInput
                        options={primaryUnitOptions}
                        value={field.value}
                        onChange={(value) => field.onChange(value)}
                        placeholder="Select Primary Unit"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="secondaryUnit"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Secondary Unit</FormLabel>
                    <FormControl>
                      <SelectInput
                        options={secondaryUnitOptions}
                        value={field.value}
                        onChange={(value) => field.onChange(value)}
                        placeholder="Select Secondary Unit"
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="conversionRate"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Conversion Rate</FormLabel>
                    <FormControl>
                      <Input placeholder="eg. 10" {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </DialogContentBorderedScrollableArea>
          <DialogFooterBordered>
            <DialogClose>
              <Button intent="outline">Cancel</Button>
            </DialogClose>
            <Button intent="primary" type="submit">
              Save
            </Button>
          </DialogFooterBordered>
        </form>
      </Form>
    </>
  );
};

const primaryUnitOptions = [
  { label: "First", value: "first" },
  { label: "Second", value: "second" },
];
const secondaryUnitOptions = [
  { label: "First", value: "first" },
  { label: "Second", value: "second" },
];
