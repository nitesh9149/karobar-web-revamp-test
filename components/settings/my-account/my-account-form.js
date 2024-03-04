"use client";
import React from "react";
import { zodResolver } from "@hookform/resolvers/zod";
import { useForm } from "react-hook-form";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "../../ui/form";
import { ImageUpload, InputwithIcons } from "../../ui/input";
import { CallIcon, LogoutIcon, MailIcon, PersonIcon } from "../../icons";
import { z } from "zod";
import { Button } from "../../ui/button";

const myAccountSchema = z.object({
  photo: z.any(),
  fullName: z.string().optional(),
  phoneNumber: z.string().optional(),
  email: z.string().email({ message: "Please enter valid Email" }),
});

export const MyAccountForm = () => {
  const form = useForm({
    resolver: zodResolver(myAccountSchema),
    defaultValues: {
      photo: "",
      fullName: "",
      email: "",
    },
  });

  function onSubmit(values) {
    console.log("values", values);
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} className="space-y-6">
        <div className="w-full flex flex-col lg:flex-row items-stretch gap-4 lg:gap-8">
          <FormField
            control={form.control}
            name="photo"
            render={({ field: { value, onChange, ...rest } }) => (
              <FormItem>
                <FormControl>
                  <ImageUpload
                    placeholder="Upload Photo"
                    value={value}
                    onChange={(e) => {
                      if (!e.target.files.length > 0) return;
                      onChange(e.target.files[0]);
                    }}
                    type="file"
                    accept="image/*"
                    {...rest}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <div className="flex-grow space-y-6">
            <FormField
              control={form.control}
              name="fullName"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Name</FormLabel>
                  <FormControl>
                    <InputwithIcons
                      startIcon={<PersonIcon />}
                      placeholder="Enter your Name"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="phoneNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Phone Number</FormLabel>
                  <FormControl>
                    <InputwithIcons
                      startIcon={<CallIcon />}
                      placeholder="Enter your Phone Number"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="email"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Your Email</FormLabel>
                  <FormControl>
                    <InputwithIcons
                      startIcon={<MailIcon />}
                      placeholder="Enter your Email"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="w-full flex items-center justify-between py-4 border-t border-t-soft">
          <Button iconStart={LogoutIcon} intent="plainError">
            Logout
          </Button>
          <Button type="submit">Save Account</Button>
        </div>
      </form>
    </Form>
  );
};
