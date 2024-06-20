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
import { PhoneNumberWithPhoneCode } from "../phone-number-with-phone-code";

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
            validate: (value) =>
              country.phoneNumberValidationRegex.test(value) ||
              "Invalid PhoneNumber format",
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
                <PhoneNumberWithPhoneCode
                  placeholder={country.phoneNumberHintText}
                  startIconClassName={
                    REGION.countries.length > 1 && "pointer-events-auto"
                  }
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

export { LoginByPhoneNumberForm };
