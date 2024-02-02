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
import { ImageInput, Input, InputwithIcons } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import {
  CallIcon,
  HeapSnapshotIcon,
  InfoIcon,
  LocationIcon,
  MailIcon,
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
  panNumber: z.coerce.number().optional(),
  panType: z.string().optional(),
  authorizedSignature: z.any().optional(),
});

const BusinessProfileForm = () => {
  const [imgPreview, setImgPreview] = useState("");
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
      panNumber: "",
      panType: "",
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
          BusinessProfile
        </div>
        <div className="flex flex-col md:flex-row items-start self-stretch gap-4 md:gap-8 px-8">
          <FormField
            control={form.control}
            name="businessLogo"
            render={({ field: { value, onChange, ...rest } }) => (
              <FormItem>
                <FormControl>
                  <ImageInput
                    preview={imgPreview}
                    onChange={(e) => onChange(e.target.files[0])}
                    type="file"
                    accept="image/*"
                    {...rest}
                  />
                </FormControl>
              </FormItem>
            )}
          />
          <div className="w-full space-y-8 lg:max-w-[800px]">
            <div className="w-full grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name</FormLabel>
                    <FormControl>
                      <InputwithIcons
                        leadingIcon={<SearchIcon />}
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
                        leadingIcon={<MailIcon />}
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
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger
                          intent="outline"
                          className="h-11 gap-2 justify-start py-0 bg-background hover:bg-secondary text-default text-16"
                        >
                          <span>
                            <LocationIcon />
                          </span>
                          <SelectValue placeholder="Select Business Category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {businessCategories.map(({ label, value }) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
                        leadingIcon={<CallIcon />}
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
                    <Select
                      onValueChange={field.onChange}
                      defaultValue={field.value}
                    >
                      <FormControl>
                        <SelectTrigger
                          intent="outline"
                          className="h-11 gap-2 justify-start py-0 bg-background hover:bg-secondary text-default text-16"
                        >
                          <span>
                            <LocationIcon />
                          </span>
                          <SelectValue placeholder="Select Business Category" />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent>
                        {businessCategories.map(({ label, value }) => (
                          <SelectItem key={value} value={value}>
                            {label}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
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
              <div className="w-full grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="province"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Province</FormLabel>
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger
                              intent="outline"
                              className="h-11 gap-2 justify-start py-0 bg-background hover:bg-secondary text-default text-16"
                            >
                              <span>
                                <LocationIcon />
                              </span>
                              <SelectValue placeholder="Select Province" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {provinces.map(({ label, value }) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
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
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger
                              intent="outline"
                              className="h-11 gap-2 justify-start py-0 bg-background hover:bg-secondary text-default text-16"
                            >
                              <span>
                                <LocationIcon />
                              </span>
                              <SelectValue placeholder="Select District" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {provinces.map(({ label, value }) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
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
                      <FormControl>
                        <Select
                          onValueChange={field.onChange}
                          defaultValue={field.value}
                        >
                          <FormControl>
                            <SelectTrigger
                              intent="outline"
                              className="h-11 gap-2 justify-start py-0 bg-background hover:bg-secondary text-default text-16"
                            >
                              <span>
                                <LocationIcon />
                              </span>
                              <SelectValue placeholder="Select Municipality" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent>
                            {provinces.map(({ label, value }) => (
                              <SelectItem key={value} value={value}>
                                {label}
                              </SelectItem>
                            ))}
                          </SelectContent>
                        </Select>
                      </FormControl>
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
                          leadingIcon={<HeapSnapshotIcon />}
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
              <div className="w-full grid md:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="panNumber"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Pan/Vat Number</FormLabel>
                      <FormControl>
                        <Input
                          placeholder="Enter the name of party"
                          {...field}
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
                        <Input
                          placeholder="Enter the name of party"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="streetAdress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Street Address</FormLabel>
                      <FormControl>
                        <InputwithIcons
                          leadingIcon={<HeapSnapshotIcon />}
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
              <div className="text-16 font-semibold">Authorized Signature</div>
              <div className="w-full">
                <AuthorizedSignature />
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
