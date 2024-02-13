import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../ui/form";
import { Input } from "../../ui/input";
import { CheckIcon, UnfoldIcon } from "../../icons";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "../../ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";
import { Button } from "../../ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/lib/utils";
import { DialogClose } from "@/components/ui/dialog";

const phoneNumberSchema = z.object({
  countryCode: z.string({ required_error: "Country Code is required" }),
  phoneNumber: z
    .string({ required_error: "Phone Number is required" })
    .min(10, "Number must be 10 digits")
    .max(10, "Number must be 10 digits"),
});

const codes = [
  { label: "Nepal", value: "+977" },
  { label: "Bangladesh", value: "+911" },
  { label: "India", value: "+42" },
  { label: "United States of America", value: "+91" },
];

export const AddPhoneNumber = ({ openOtpDialog }) => {
  const form = useForm({
    resolver: zodResolver(phoneNumberSchema),
    defaultValues: {
      countryCode: "+977",
      phoneNumber: "",
    },
  });

  function onSubmit(values) {
    console.log("values", values);
    openOtpDialog();
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="flex items-start gap-3 py-6">
          <FormField
            control={form.control}
            name="countryCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Country Code</FormLabel>
                <Popover>
                  <PopoverTrigger asChild>
                    <FormControl>
                      <Button
                        intent="outline"
                        role="combobox"
                        iconEnd={UnfoldIcon}
                        className="w-40 justify-between font-normal h-11 py-0 bg-background hover:bg-secondary focus-visible:ring-2 focus-visible:ring-offset-soft focus-visible:ring-offset-2"
                      >
                        {field.value
                          ? codes.find(({ value }) => value === field.value)
                              ?.value || "Select Country Code"
                          : "Select Country Code"}
                      </Button>
                    </FormControl>
                  </PopoverTrigger>
                  <PopoverContent align="start" className="w-[310px] p-0">
                    <Command>
                      <CommandInput
                        placeholder="Search country name"
                        autoComplete="off"
                      />
                      <CommandEmpty>Country not found.</CommandEmpty>
                      <CommandGroup>
                        {codes.map(({ label, value }) => (
                          <CommandItem
                            key={value}
                            value={label}
                            onSelect={() => {
                              form.setValue("countryCode", value);
                            }}
                          >
                            <span
                              className={cn(
                                "mr-2",
                                value === field.value
                                  ? "opacity-100"
                                  : "opacity-0"
                              )}
                            >
                              <CheckIcon />
                            </span>
                            {`${label} (${value})`}
                          </CommandItem>
                        ))}
                      </CommandGroup>
                    </Command>
                  </PopoverContent>
                </Popover>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="flex-grow">
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Add Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      placeholder="Enter your number"
                      type="number"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="w-full flex gap-4 items-center justify-end">
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button
            type="submit"
            aria-description="An OTP Will Be Sent To The Provided Phone Number"
          >
            Verify Number
          </Button>
        </div>
      </form>
    </Form>
  );
};
