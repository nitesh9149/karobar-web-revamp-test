"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormDescription,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import {
  DatePicker,
  ImageInput,
  Input,
  InputwithLeadingText,
} from "@/components/ui/input";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { zodResolver } from "@hookform/resolvers/zod";
import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import MultiButtons from "./multi-buttons";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import CustomFieldForm from "./custom-field-form";
import { ChevronLeft } from "@/components/icons";

const partyTypes = [
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];

const paymentTypes = [
  { label: "To Give", value: "toGive" },
  { label: "To Receive", value: "toReceive" },
];

const partyCategories = [
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];

const formSchema = z.object({
  userImage: z.any(),
  fullName: z.string({ required_error: "Full name is required" }).min(5, {
    message: "Full name must be at least 5 characters.",
  }),
  phoneNumber: z
    .string()
    .min(8, { message: "Phone number must be atleast 8 characters" })
    .max(12, { message: "Phone number cannot be more than 12 characters" }),
  partyCategory: z.string({ required_error: "Party Category is required" }),
  partyType: z.string(),
  paymentType: z.string(),
  openingBalance: z.coerce
    .number({ required_error: "Opening balance is required" })
    .nonnegative({ message: "Balance cannot be negative" }),
  asOfDate: z.date(),
  partyAddress: z.string(),
  partyEmail: z.string().email("Must be a valid email"),
});

const getImageData = (e) => {
  const dataTransfer = new DataTransfer();
  Array.from(e.target?.files).forEach((image) => dataTransfer.items.add(image));
  const files = dataTransfer.files;
  const displayUrl = URL.createObjectURL(e.target.files[0]);
  return { files, displayUrl };
};

const AddPartyForm = ({ setCustomFieldModalOpen, setAddPartyModalOpen }) => {
  const [isImageInputDisabled, setImageInputDisabled] = useState(false);
  const [isPartyCategoryDisabled, setPartyCategoryDisabled] = useState(false);
  const [imgPreview, setImgPreview] = useState("");
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      fullName: "",
      phoneNumber: "",
      balanceType: "",
      partyType: "customer",
      paymentType: "toGive",
      partyAddress: "",
      partyEmail: "",
      asOfDate: "",
      openingBalance: 0,
    },
  });
  function onSubmit(values) {
    console.log(values);
  }
  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-7 px-7 py-5 w-full h-auto">
          <div className="flex flex-col md:flex-row items-center md:items-start self-stretch gap-7">
            {!isImageInputDisabled && (
              <FormField
                control={form.control}
                name="userImage"
                render={({ field: { value, onChange, ...rest } }) => (
                  <FormItem>
                    <FormControl>
                      <ImageInput
                        preview={imgPreview}
                        type="file"
                        {...rest}
                        onChange={(e) => {
                          const { files, displayUrl } = getImageData(e);
                          setImgPreview(displayUrl);
                          onChange(files);
                        }}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            )}
            <div className="w-full grid md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="fullName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Full Name</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter the name of party" {...field} />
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
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input placeholder="Enter party phone no." {...field} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              {!isPartyCategoryDisabled && (
                <FormField
                  control={form.control}
                  name="partyCategory"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Party Category</FormLabel>
                      <Select
                        onValueChange={field.onChange}
                        defaultValue={field.value}
                      >
                        <FormControl>
                          <SelectTrigger
                            intent="outline"
                            className="h-11 py-0 bg-background hover:bg-secondary text-default-tertiary text-16"
                          >
                            <SelectValue placeholder="Select Category" />
                          </SelectTrigger>
                        </FormControl>
                        <SelectContent>
                          {partyCategories.map(({ label, value }) => (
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
              )}
              <FormField
                control={form.control}
                name="partyType"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Party Type</FormLabel>
                    <FormControl>
                      <MultiButtons
                        className="gap-4"
                        buttons={partyTypes}
                        selected={field.value}
                        setSelected={field.onChange}
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
          </div>
          <Tabs defaultValue="credit" className="w-full">
            <TabsList aria-label="Info tabs" className="my-5">
              <TabsTrigger value="credit">Credit Info</TabsTrigger>
              <TabsTrigger value="additional">Additional Info</TabsTrigger>
            </TabsList>
            <TabsContent value="credit">
              <div className="w-full md:max-w-[600px] grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-3">
                  <FormField
                    control={form.control}
                    name="openingBalance"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Opening Balance</FormLabel>
                        <FormControl>
                          <InputwithLeadingText
                            text="Rs."
                            type="number"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    control={form.control}
                    name="paymentType"
                    render={({ field }) => (
                      <FormItem>
                        <FormControl>
                          <MultiButtons
                            className="gap-4"
                            buttons={paymentTypes}
                            selected={field.value}
                            setSelected={field.onChange}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
                <FormField
                  control={form.control}
                  name="asOfDate"
                  render={({ field }) => (
                    <FormItem className="bg-sidebar-neutral-5">
                      <FormLabel>As of Date</FormLabel>
                      <FormControl>
                        <DatePicker
                          date={field.value}
                          setDate={field.onChange}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </TabsContent>
            <TabsContent value="additional">
              <div className="w-full md:max-w-[600px] grid grid-cols-1 md:grid-cols-2 gap-6 mb-4">
                <FormField
                  control={form.control}
                  name="partyAddress"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Party&apos;s Address</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter party's address" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
                <FormField
                  control={form.control}
                  name="partyEmail"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Party&apos;s Email</FormLabel>
                      <FormControl>
                        <Input placeholder="Enter party's email" {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
              <Button
                type="button"
                onClick={() => {
                  setCustomFieldModalOpen(true);
                  setAddPartyModalOpen(false);
                }}
                intent="plain"
                className="gap-x-4 pl-0"
              >
                <span>
                  <ChevronLeft />
                </span>
                <span>Add Custom Field</span>
              </Button>
            </TabsContent>
          </Tabs>
        </div>
        <div className="w-full border-t-2 border-t-soft flex gap-4 justify-end py-4 px-6">
          <Button intent="outline">Save & New</Button>
          <Button intent="primary">Save Party</Button>
        </div>
      </form>
    </Form>
  );
};

export default AddPartyForm;
