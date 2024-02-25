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
import {
  DialogClose,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import Image from "next/image";

export const AddPhoneNumberForm = ({ openOtpDialog, ...props }) => {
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
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="flex items-start gap-3">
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
                          className="w-[150px] justify-between font-normal h-11 py-0 bg-background hover:bg-secondary focus-visible:ring-2 focus-visible:ring-offset-soft focus-visible:ring-offset-2"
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
                          {codes.map(({ label, value, src }) => (
                            <CommandItem
                              key={value}
                              value={label}
                              onSelect={() => {
                                field.onChange(value);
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
                              <figure className="relative size-4 overflow-hidden mr-2">
                                <Image src={src} alt={`${src} flag`} fill />
                              </figure>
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
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button
            type="submit"
            aria-description="An OTP Will Be Sent To The Provided Phone Number"
          >
            Verify Number
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const phoneNumberSchema = z.object({
  countryCode: z.string({ required_error: "Country Code is required" }),
  phoneNumber: z
    .string({ required_error: "Phone Number is required" })
    .min(10, "Number must be 10 digits")
    .max(10, "Number must be 10 digits"),
});

const codes = [
  { label: "Nepal", value: "+977", src: "/img/flags/flag-nepal.png" },
  { label: "Bangladesh", value: "+911", src: "/img/flags/flag-bangladesh.png" },
  { label: "India", value: "+42", src: "/img/flags/flag-india.png" },
  {
    label: "United States of America",
    value: "+91",
    src: "/img/flags/flag-us.png",
  },
];
