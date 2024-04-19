import React, { useState } from "react";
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
import { Button, ButtonWithLoader } from "../../ui/button";
import { zodResolver } from "@hookform/resolvers/zod";
import { cn } from "@/utils";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import Image from "next/image";
import { updateUserInfo } from "@/services/user";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/auth";

export const AddPhoneNumberForm = ({
  updatePhoneNumber,
  openOtpDialog,
  ...props
}) => {
  const { user } = useAuth();
  const { toast } = useToast();
  const form = useForm({
    resolver: zodResolver(phoneNumberSchema),
    defaultValues: {
      countryCode: "+977",
      phoneNumber: "",
    },
  });

  async function onSubmit(values) {
    try {
      const { data } = await updateUserInfo({
        phone_number: values.phoneNumber,
        country: "np",
      });

      openOtpDialog();
      updatePhoneNumber(values.phoneNumber);
      toast({
        title: data?.detail || "Otp Sent Successfully!!",
      });
    } catch (error) {
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.phone_number?.[0] ?? "Something went wrong!!",
      });
      console.log({ error });
    }
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <div className="flex items-start gap-3 pt-6">
          <FormField
            control={form.control}
            name="countryCode"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Country Code</FormLabel>
                <PhoneNumberSelect
                  options={codes}
                  value={field.value}
                  onChange={(value) => field.onChange(value)}
                />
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
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <ButtonWithLoader
            type="submit"
            disabledAndLoading={form.formState.isSubmitting}
          >
            Verify Number
          </ButtonWithLoader>
        </DialogFooter>
      </form>
    </Form>
  );
};

const PhoneNumberSelect = ({ options, value: currentCode, onChange }) => {
  const [isPopoverOpen, setPopoverOpen] = useState(false);
  return (
    <Popover open={isPopoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <Button
            intent="outline"
            role="combobox"
            iconEnd={UnfoldIcon}
            className="w-[150px] justify-between font-normal h-11 py-0 bg-background hover:bg-secondary focus-visible:ring-2 focus-visible:ring-offset-soft focus-visible:ring-offset-2"
          >
            {currentCode
              ? options.find(({ value }) => value === currentCode)?.value ||
                "Select Country Code"
              : "Select Country Code"}
          </Button>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[310px] p-0">
        <Command>
          <CommandInput placeholder="Search country name" autoComplete="off" />
          <CommandEmpty>Country not found.</CommandEmpty>
          <CommandGroup>
            {options.map(({ label, value, src }) => (
              <CommandItem
                key={value}
                value={label}
                onSelect={() => {
                  onChange(value);
                  setPopoverOpen(false);
                }}
              >
                <span
                  className={cn(
                    "mr-2",
                    currentCode === value ? "opacity-100" : "opacity-0"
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
