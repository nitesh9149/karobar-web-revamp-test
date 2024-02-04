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
  Input,
  InputwithIcons,
} from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  BankIcon,
  CallIcon,
  CategoryIcon,
  ChevronRight,
  HeapSnapshotIcon,
  InfoIcon,
  LocationIcon,
  MailIcon,
  MapIcon,
  SearchIcon,
} from "../icons";
import AuthorizedSignature from "./authorized-signature";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { Button } from "../ui/button";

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

const BusinessProfileForm = () => {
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
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="py-6 mx-8 text-default text-20 font-semibold text-left">
          Business Profile
        </div>
        <div className="flex flex-col lg:flex-row items-start self-stretch gap-4 lg:gap-8 px-8">
          <FormField
            control={form.control}
            name="businessLogo"
            render={({ field: { value, onChange, ...rest } }) => (
              <FormItem>
                <FormControl>
                  <ImageUpload
                    placeholder="Upload Logo"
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
          <div className="w-full space-y-8 lg:max-w-[800px]">
            <div className="w-full grid lg:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name</FormLabel>
                    <FormControl>
                      <InputwithIcons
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
                      placeholder="Select Business Category"
                      icon={<CategoryIcon />}
                    />
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
            <FormSeparator />
            <div className="flex flex-col gap-4">
              <div className="text-16 font-semibold">
                Additional Information
              </div>
              <div className="w-full grid lg:grid-cols-2 gap-6">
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
            <FormSeparator />
            <div className="flex flex-col gap-4">
              <div className="text-16 font-semibold">Financial Information</div>
              <div className="w-full grid lg:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="registrationNumber"
                  render={({ field: { value, onChange, ...rest } }) => (
                    <FormItem>
                      <FormLabel>Pan/Vat Number</FormLabel>
                      <div className="relative">
                        <FormControl>
                          <InputwithIcons
                            value={value.number}
                            onChange={(e) =>
                              onChange({ ...value, number: e.target.value })
                            }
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
                        <Select
                          onValueChange={(data) => {
                            onChange({ number: "", type: data });
                          }}
                          defaultValue={value.type}
                          className="relative"
                        >
                          <SelectTrigger
                            intent="outline"
                            className="absolute max-w-16 inset-y-1 end-1 bg-surface hover:bg-secondary text-default text-12 rounded-3"
                          >
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent className="p-0" align="end">
                            {panTypes?.map(({ label, value }) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </div>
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
                        <InputwithIcons
                          startIcon={<BankIcon />}
                          endIcon={<ChevronRight />}
                          readOnly
                          className="placeholder:text-primary cursor-pointer"
                          placeholder="Add Bank Account"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <FormSeparator />
            <div className="flex flex-col gap-4">
              <div className="text-16 font-semibold">Authorized Signature</div>
              <div className="w-full">
                <FormField
                  control={form.control}
                  name="authorizedSignature"
                  render={({ field: { value, onChange, ...rest } }) => (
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
                          {...rest}
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <div className="w-full flex items-center justify-end py-4 border-t border-t-soft">
              <Button type="submit">Save Details</Button>
            </div>
          </div>
        </div>
      </form>
    </Form>
  );
};

export default BusinessProfileForm;
