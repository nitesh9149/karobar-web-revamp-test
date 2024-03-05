"use client";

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
import { Button } from "../ui/button";
import Image from "next/image";

export function LoginForm() {
  const form = useForm({
    defaultValues: {
      phoneNumber: "",
    },
  });

  function onSubmit(values) {
    console.log({ values });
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
        <Button type="submit" className="mt-5 w-full">
          Continue
        </Button>
      </form>
    </Form>
  );
}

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
