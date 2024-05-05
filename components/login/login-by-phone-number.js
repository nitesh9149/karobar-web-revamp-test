import React, { useState } from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useForm } from "react-hook-form";
import { InputwithIcons } from "../ui/input";
import { ButtonWithLoader } from "../ui/button";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { sendOtpRequest } from "@/services/auth";
import { REGION } from "@/config/region";
import { Popover, PopoverContent } from "../ui/popover";
import { PopoverTrigger } from "@radix-ui/react-popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "../ui/command";
import { useSelectedCountry } from "@/context/country";

function LoginByPhoneNumberForm({ afterSubmit }) {
  const { toast } = useToast();
  const { country } = useSelectedCountry();

  const form = useForm({
    defaultValues: {
      phoneNumber: "",
    },
  });

  async function onSubmit(values) {
    const { phoneNumber } = values;

    try {
      const data = await sendOtpRequest({
        phone_number: phoneNumber,
        country: country.code,
      });
      afterSubmit(phoneNumber);
      toast({
        title: data?.detail,
      });
    } catch (error) {
      console.log({ error });
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data.detail || "Something Went Wrong",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          name="phoneNumber"
          control={form.control}
          rules={{
            required: "Please enter a phone number",
            // validate: (value) =>
            //   country.phoneNumberValidationRegex.test(value) ||
            //   "Invalid PhoneNumber format",
            minLength: {
              value: country.phoneNumberLength,
              message: `Please provide exactly ${country.phoneNumberLength} digits`,
            },
            maxLength: {
              value: country.phoneNumberLength,
              message: `Please provide exactly ${country.phoneNumberLength} digits`,
            },
          }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>

              <FormControl>
                <InputwithIcons
                  startIcon={<DialCodeWithCountry />}
                  startIconClassName={
                    REGION.countries.length > 1
                      ? "pointer-events-auto"
                      : "pointer-events-none"
                  }
                  className="pl-[87px]"
                  placeholder={country.phoneNumberHintText}
                  {...field}
                />
              </FormControl>
              <FormMessage />
            </FormItem>
          )}
        />

        <ButtonWithLoader
          type="submit"
          className="mt-5 w-full"
          disabledAndLoading={form.formState.isSubmitting}
        >
          Continue
        </ButtonWithLoader>
      </form>
    </Form>
  );
}

function DialCodeWithCountry() {
  const { country, setCountry } = useSelectedCountry();
  const [countryPopoverOpen, setCountryPopoverOpen] = useState(false);

  return (
    <Popover
      open={countryPopoverOpen}
      onOpenChange={(open) => {
        // Only show popover for more than one countries
        if (REGION.countries.length > 1) {
          setCountryPopoverOpen(open);
        }
      }}
    >
      <PopoverTrigger className="flex items-center gap-x-2 text-default text-16 font-normal">
        <figure className="relative w-4 h-4 flex items-center">
          <Image
            fill
            className="object-contain"
            alt={`${country.name} Flag`}
            src={country.flag}
          />
        </figure>
        <span>{country.dialCode}</span>
      </PopoverTrigger>

      <PopoverContent
        sideOffset={20}
        alignOffset={-20}
        align="start"
        className="w-[310px] border border-border p-0"
      >
        <Command>
          <CommandInput align="end" placeholder="Search Country" />
          <CommandEmpty>Country not found.</CommandEmpty>
          <CommandList>
            {REGION.countries.map((c) => {
              return (
                <CommandItem
                  key={c.name}
                  className="flex items-center gap-x-3"
                  value={c}
                  onSelect={() => {
                    setCountry(c);
                    setCountryPopoverOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={c.name === country.name} />
                  <figure className="relative w-4 h-4 flex items-center">
                    <Image
                      fill
                      className="object-contain"
                      alt={`${c.name} Flag`}
                      src={c.flag}
                    />
                  </figure>
                  {c.name}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
}

export { LoginByPhoneNumberForm };
