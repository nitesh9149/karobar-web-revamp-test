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
import { BodyMd } from "@/components/ui/typography";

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
      phoneNumber: "",
    },
  });

  function onSubmit(values) {
    console.log("values", values);
  }

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="bg-background border border-soft rounded-4"
      >
        <BodyMd weight="600" className="py-4 px-6">
          Basic Information
        </BodyMd>
        <div className="grid grid-cols-1 lg:grid-cols-[1fr_110px] gap-8 p-6 border-t border-soft">
          <div className="lg:order-last">
            <FormField
              control={form.control}
              name="photo"
              render={({ field: { value, onChange } }) => (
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
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
          <div className="space-y-6">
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
        <div className="w-full flex items-center justify-between py-4 border-t border-soft px-6">
          <Button iconStart={LogoutIcon} intent="plain" className="text-error">
            Logout
          </Button>
          {/* handle disabled state */}
          <Button type="submit" className="px-3" disabled>
            Update Account
          </Button>
        </div>
      </form>
    </Form>
  );
};
