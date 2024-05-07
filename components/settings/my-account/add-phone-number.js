import React, { useState } from "react";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../ui/form";
import { Input } from "../../ui/input";
import { UnfoldIcon } from "../../icons";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "../../ui/command";
import { Popover, PopoverContent, PopoverTrigger } from "../../ui/popover";
import { Button, ButtonWithLoader } from "../../ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import Image from "next/image";
import { updateUserInfo } from "@/services/user";
import { useToast } from "@/hooks/use-toast";
import { useSelectedCountry } from "@/context/country";
import { REGION } from "@/config/region";

export const AddPhoneNumberForm = ({
  updatePhoneNumber,
  openOtpDialog,
  ...props
}) => {
  const { toast } = useToast();
  const { country } = useSelectedCountry();

  const form = useForm({
    defaultValues: {
      dialCode: country.dialCode,
      phoneNumber: "",
    },
  });

  async function onSubmit(values) {
    try {
      const { data } = await updateUserInfo({
        phone_number: values.phoneNumber,
        country: country.code,
      });
      openOtpDialog();
      updatePhoneNumber(values.phoneNumber);
      toast({ title: data?.detail || "Otp Sent Successfully!!" });
    } catch (error) {
      console.log({ error });
      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.phone_number?.[0] ?? "Something went wrong!!",
      });
    }
  }

  const dialCode = form.watch("dialCode");

  const countryByDialCode = REGION.countries.find(
    (country) => country.dialCode === dialCode
  );

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <div className="flex items-start gap-3 pt-6">
          <FormField
            control={form.control}
            name="dialCode"
            rules={{ require: "Country Code is Required" }}
            render={({ field }) => (
              <FormItem>
                <FormLabel>Country Code</FormLabel>
                <PhoneNumberComboBox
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
              rules={{
                required: "Please enter a phone number",
                validate: (value) =>
                  countryByDialCode.phoneNumberValidationRegex.test(value) ||
                  "Invalid PhoneNumber format",
                minLength: {
                  value: countryByDialCode.phoneNumberLength,
                  message: `Please provide exactly ${countryByDialCode.phoneNumberLength} digits`,
                },
                maxLength: {
                  value: countryByDialCode.phoneNumberLength,
                  message: `Please provide exactly ${countryByDialCode.phoneNumberLength} digits`,
                },
              }}
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Add Phone Number</FormLabel>
                  <FormControl>
                    <Input
                      type="number"
                      intent="transparent"
                      placeholder="Enter your number"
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

const PhoneNumberComboBox = ({ value: currentCode, onChange }) => {
  const [isPopoverOpen, setPopoverOpen] = useState(false);
  return (
    <Popover open={isPopoverOpen} onOpenChange={setPopoverOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <Button
            intent="outline"
            role="combobox"
            iconEnd={UnfoldIcon}
            className="w-[150px] justify-between font-normal h-11 py-0"
          >
            {REGION.countries.find(({ dialCode }) => dialCode === currentCode)
              ?.dialCode ?? "Select Country Code"}
          </Button>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent align="start" className="w-[310px] p-0">
        <Command>
          <CommandInput placeholder="Search country name" autoComplete="off" />
          <CommandEmpty>Country not found.</CommandEmpty>
          <CommandList>
            {REGION.countries.map(({ name, dialCode, flag }) => (
              <CommandItem
                key={dialCode}
                value={dialCode}
                onSelect={() => {
                  onChange(dialCode);
                  setPopoverOpen(false);
                }}
              >
                <CommandItemIndicator isSelected={currentCode === dialCode} />
                <figure className="relative size-4 overflow-hidden mr-2">
                  <Image src={flag} alt={`${name} Flag`} fill />
                </figure>
                {`${name} (${dialCode})`}
              </CommandItem>
            ))}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
};
