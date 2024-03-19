"use client";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormSeparator,
} from "@/components/ui/form";
import {
  SelectInput,
  ImageUpload,
  InputwithIcons,
  InputwithDropdown,
} from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  CallIcon,
  CaretRight,
  CategoryIcon,
  HeapSnapshotIcon,
  InfoIcon,
  LocationIcon,
  MailIcon,
  MapIcon,
  SearchIcon,
} from "../icons";
import { AuthorizedSignature } from "./my-account/authorized-signature";
import { Button } from "../ui/button";
import { BodyMd } from "../ui/typography";

const provinces = [
  { label: "Koshi", value: "koshi" },
  { label: "Bagmati", value: "bagmati" },
];

const businessTypes = [
  { label: "Service", value: "service" },
  { label: "Business", value: "business" },
];

const businessCategories = [
  { label: "Information Technology", value: "informationTechnology" },
  { label: "Finance", value: "finance" },
];

const panTypes = [
  { label: "Pan", value: "pan" },
  { label: "Vat", value: "vat" },
];

const businessProfileSchema = z.object({
  businessLogo: z.any(),
  businessName: z
    .string({ required_error: "Business Name is required" })
    .min(3, { message: "Business Name must be atlest 3 characters" }),
  businessEmail: z
    .string({ required_error: "Business Email is Required" })
    .email("Please enter valid email address"),
  businessType: z.string().optional(),
  businessContact: z.string().optional(),
  businessCategory: z.string().optional(),
  province: z.string().optional(),
  municipality: z.string().optional(),
  district: z.string().optional(),
  street: z.string().optional(),
  bankAccounts: z.string().optional(),
  registrationNumber: z.object({
    number: z.coerce.number(),
    type: z.string(),
  }),
  authorizedSignature: z.any().optional(),
});

export const BusinessProfileForm = () => {
  const form = useForm({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: {
      businessLogo: "",
      businessName: "",
      businessEmail: "",
      businessType: "",
      businessContact: "",
      businessCategory: "",
      province: "",
      municipality: "",
      district: "",
      street: "",
      registrationNumber: {
        number: "",
        type: "vat",
      },
      panType: "",
      bankAccounts: "",
      authorizedSignature: "",
    },
  });

  function onSubmit(values) {
    console.log(values);
  }
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="border border-soft px-6 bg-background max-w-[620px] rounded-4"
      >
        <SectionTitle title="Basic Information" />
        <div className="border-t border-soft -mx-6 p-6 space-y-6">
          <div className="grid grid-cols-[1fr_110px] gap-8">
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Basic Name</FormLabel>
                    <FormControl>
                      <InputwithIcons
                        aria-required
                        startIcon={<SearchIcon />}
                        placeholder="Enter your Business Name"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="businessContact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Contact Number</FormLabel>
                    <FormControl>
                      <InputwithIcons
                        startIcon={<CallIcon />}
                        placeholder="Enter your Business Contact Number"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormField
              control={form.control}
              name="businessLogo"
              render={({ field: { value, onChange, ...rest } }) => (
                <FormItem>
                  <FormControl>
                    <ImageUpload
                      placeholder="Upload Logo"
                      placeholderSource="/img/logo-placeholder.png"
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
          </div>
          <FormField
            control={form.control}
            name="businessEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Business Email</FormLabel>
                <FormControl>
                  <InputwithIcons
                    startIcon={<MailIcon />}
                    placeholder="Enter your Business Email"
                    {...field}
                  />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="businessCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Category</FormLabel>
                  <SelectInput
                    options={businessCategories}
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                    placeholder="Select Category"
                    icon={<LocationIcon />}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="businessType"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Type</FormLabel>
                  <SelectInput
                    options={businessTypes}
                    icon={<InfoIcon />}
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                    placeholder="Select Business Type"
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="border-t border-soft pt-2 pb-6 -mx-6 px-6">
          <SectionTitle title="Address Information" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="province"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Province</FormLabel>
                  <SelectInput
                    options={provinces}
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                    placeholder="Select Province"
                    icon={<LocationIcon />}
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="district"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>District</FormLabel>
                  <FormControl>
                    <SelectInput
                      options={provinces}
                      value={field.value}
                      onChange={(value) => field.onChange(value)}
                      placeholder="Select District"
                      icon={<CategoryIcon />}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="municipality"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Municipality</FormLabel>
                  <SelectInput
                    icon={<LocationIcon />}
                    value={field.value}
                    onChange={(value) => field.onChange(value)}
                    options={provinces}
                    placeholder="Select Municipality"
                  />
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="street"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Street Address</FormLabel>
                  <FormControl>
                    <InputwithIcons
                      startIcon={<MapIcon />}
                      placeholder="Enter the name of the Street"
                      {...field}
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="border-t border-soft pt-2 pb-6 -mx-6 px-6">
          <SectionTitle title="Financial Information" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="registrationNumber"
              render={({ field: { value, onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Pan/Vat Number</FormLabel>
                  <FormControl>
                    <InputwithDropdown
                      value={value.number}
                      onChange={(e) =>
                        onChange({ ...value, number: e.target.value })
                      }
                      selectValue={value.type}
                      onSelectChange={(data) =>
                        onChange({ number: "", type: data })
                      }
                      options={panTypes}
                      startIcon={<HeapSnapshotIcon />}
                      className="pl-10 pr-20"
                      {...rest}
                      placeholder={
                        value.type === "vat"
                          ? "Please enter VAT"
                          : "Please enter PAN Number"
                      }
                    />
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
            <FormField
              control={form.control}
              name="bankAccounts"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Bank Account</FormLabel>
                  <FormControl>
                    <Button
                      className="justify-between text-primary"
                      iconEnd={CaretRight}
                      intent="outline"
                    >
                      Add Bank Account
                    </Button>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <FormSeparator />
        <div className="border-t border-soft pt-2 -mx-6 px-6 pb-6">
          <SectionTitle title="Authorized Signature" />
          <div className="w-full">
            <FormField
              control={form.control}
              name="authorizedSignature"
              render={({ field: { value, onChange } }) => (
                <FormItem>
                  <FormControl>
                    <AuthorizedSignature
                      placeholder="Upload Logo"
                      value={value}
                      onChange={(e) => {
                        if (!e.target.files.length > 0) return;
                        onChange(e.target.files[0]);
                      }}
                      onRemove={() => {
                        onChange("");
                      }}
                      type="file"
                      accept="image/*"
                    />
                  </FormControl>
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="flex items-center justify-end -mx-6 px-6 py-4 border-t border-soft">
          <Button type="submit">Save Details</Button>
        </div>
      </form>
    </Form>
  );
};

const SectionTitle = ({ title }) => {
  return (
    <div className="py-4">
      <BodyMd weight="600">{title}</BodyMd>
    </div>
  );
};
