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

const partyTypes = [
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];

const paymentTypes = [
  { label: "To Give", value: "to_give" },
  { label: "To Receive", value: "to_receive" },
];

const partyCategories = [
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];

const formSchema = z.object({
  full_name: z.string({ required_error: "Full name is required" }).min(5, {
    message: "Full name must be at least 5 characters.",
  }),
  phone_number: z
    .string()
    .min(8, { message: "Phone number must be atleast 8 characters" })
    .max(12, { message: "Phone number cannot be more than 12 characters" }),
  party_category: z.string({ required_error: "Party Category is required" }),
  party_type: z.string(),
  payment_type: z.string(),
  opening_balance: z.coerce
    .number({ required_error: "Opening balance is required" })
    .nonnegative({ message: "Balance cannot be negative" }),
  as_of_date: z.date(),
  party_address: z.string(),
  party_email: z.string().email("Must be a valid email"),
  user_image: z.any(),
});

const getImageData = (e) => {
  const dataTransfer = new DataTransfer();
  Array.from(e.target?.files).forEach((image) => dataTransfer.items.add(image));
  const files = dataTransfer.files;
  const displayUrl = URL.createObjectURL(e.target.files[0]);
  return { files, displayUrl };
};

const AddPartyForm = () => {
  const [imgPreview, setImgPreview] = useState("");
  const form = useForm({
    resolver: zodResolver(formSchema),
    defaultValues: {
      full_name: "",
      phone_number: "",
      party_category: "",
      opening_balance: 0,
      balance_type: "",
      party_type: "customer",
      payment_type: "to_give",
      party_address: "",
      party_email: "",
    },
  });
  function onSubmit(values) {
    console.log(values);
  }
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="space-y-7 px-2 w-full h-auto"
      >
        <div className="flex flex-col md:flex-row items-center md:items-start self-stretch gap-7">
          <FormField
            control={form.control}
            name="user_image"
            render={({ field: { onChange, value, ...rest } }) => (
              <FormItem>
                <FormControl>
                  <ImageInput
                    preview={imgPreview}
                    type="file"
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
          <div className="w-full grid md:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="full_name"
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
              name="phone_number"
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
            <FormField
              control={form.control}
              name="party_category"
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
            <FormField
              control={form.control}
              name="party_type"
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
            <div className="w-full max-w-[600px] grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="opening_balance"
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
                name="as_of_date"
                render={({ field }) => (
                  <FormItem className="bg-sidebar-neutral-5">
                    <FormLabel>As of Date</FormLabel>
                    <FormControl>
                      <DatePicker date={field.value} setDate={field.onChange} />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <FormField
                control={form.control}
                name="payment_type"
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
          </TabsContent>
          <TabsContent value="additional">
            <div className="w-full max-w-[600px] grid grid-cols-1 md:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="party_address"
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
                name="party_email"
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
          </TabsContent>
        </Tabs>
        {/* <div className="w-full border-t-2 border-t-soft flex gap-4 justify-end py-4 px-6">
          <Button intent="outline">Save & New</Button>
          <Button intent="primary">Save Party</Button>
        </div> */}
      </form>
    </Form>
  );
};

export default AddPartyForm;
