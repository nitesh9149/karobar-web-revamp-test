import React from "react";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../ui/form";
import { useForm } from "react-hook-form";
import { ButtonWithLoader } from "../ui/button";
import { useToast } from "@/hooks/use-toast";
import { sendOtpRequest } from "@/services/auth";
import { REGION } from "@/config/region";
import { useSelectedCountry } from "@/context/country";
import { PhoneNumberWithPhoneCode } from "../phone-number-with-phone-code";
import { zodResolver } from "@hookform/resolvers/zod";
import { z } from "zod";

function LoginByPhoneNumberForm({ afterSubmit }) {
  const { toast } = useToast();
  const { country } = useSelectedCountry();

  const form = useForm({
    resolver: zodResolver(
      z.object({
        phoneNumber: z
          .string()
          .regex(country.phoneNumberValidationRegex, {
            message: "Invalid phone number format",
          })
          .length(country.phoneNumberLength, {
            message: `Please provide exactly ${country.phoneNumberLength} digits`,
          }),
      })
    ),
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
