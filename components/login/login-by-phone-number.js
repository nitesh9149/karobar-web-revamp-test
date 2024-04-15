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
import { InputwithIcons } from "../ui/input";
import { Button, ButtonWithLoader } from "../ui/button";
import Image from "next/image";
import { axios } from "@/lib/axios";
import { useToast } from "@/hooks/use-toast";

function LoginByPhoneNumberForm({ phoneNumber, afterSubmit }) {
  const { toast } = useToast();
  const form = useForm({
    defaultValues: {
      phoneNumber: phoneNumber || "",
    },
  });

  async function onSubmit(values) {
    const { phoneNumber } = values;

    try {
      const { data } = await axios.post("/oauth/otp-request/", {
        country: "np",
        phone_number: phoneNumber,
      });
      afterSubmit(phoneNumber);
      toast({
        title: data?.detail,
      });
    } catch (error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail || "Something Went Wrong",
      });
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <FormField
          name="phoneNumber"
          control={form.control}
          rules={{ required: "Please enter a phone number" }}
          render={({ field }) => (
            <FormItem>
              <FormLabel>Phone Number</FormLabel>
              <FormControl>
                <InputwithIcons
                  startIcon={<PhoneCodeWithFlag />}
                  className="pl-[87px]"
                  placeholder="Enter phone number"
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

function PhoneCodeWithFlag() {
  return (
    <div className="flex items-center gap-x-2 text-default text-16 font-normal">
      <figure className="relative w-4 h-4">
        <Image
          alt="Nepal Flag"
          className="object-cover"
          fill
          src={"/img/flags/flag-nepal.png"}
        />
      </figure>
      +977
    </div>
  );
}
