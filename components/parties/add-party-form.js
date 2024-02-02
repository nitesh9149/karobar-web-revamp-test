"use client";

import { Button } from "@/components/ui/button";
import {
  Form,
  FormControl,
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
import { useEffect, useState } from "react";
import { ChevronLeft, CrossIcon } from "@/components/icons";
import ButtonGroup from "./button-group";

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

const AddPartyForm = ({
  openCustomFieldModal,
  additionalFields,
  setAdditionalFields,
  currentTab,
  setCurrentTab,
  form,
}) => {
  const [isImageInputDisabled, setImageInputDisabled] = useState(false);
  const [isPartyCategoryDisabled, setPartyCategoryDisabled] = useState(false);
  const [imgPreview, setImgPreview] = useState("");

  const watchUserImage = form.watch("userImage");
  useEffect(() => {
    if (!watchUserImage) {
      setImgPreview(undefined);
      return;
    }

    const objectUrl = URL.createObjectURL(watchUserImage);
    setImgPreview(objectUrl);

    // free memory when ever this component is unmounted
    return () => URL.revokeObjectURL(objectUrl);
  }, [watchUserImage]);

  function onSubmit(values) {
    console.log(values);
  }

  const removeAdditionalField = (fieldName) => {
    const updatedFields = additionalFields.filter(
      (field) => field.fieldName !== fieldName
    );
    setAdditionalFields(updatedFields);
    form.unregister(fieldName);
  };

  const changeTab = (tab) => {
    setCurrentTab(tab);
  };

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-7 px-7 py-5 w-full h-auto max-h-[70vh] overflow-y-auto">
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
                        onChange={(e) => onChange(e.target.files[0])}
                        type="file"
                        accept="image/*"
                        {...rest}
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
                rules={{
                  required: "Full Name is required",
                  minLength: {
                    value: 5,
                    message: "Name must be atleast 5 characters",
                  },
                }}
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
                rules={{
                  minLength: {
                    value: 10,
                    message: "Phone Number must be atleast 10 characters",
                  },
                  maxLength: {
                    value: 14,
                    message: "Phone Number cant be more than 14 characters",
                  },
                }}
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Phone Number</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter party phone no."
                        type="number"
                        {...field}
                      />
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
                      <ButtonGroup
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
          <Tabs value={currentTab} onValueChange={changeTab} className="w-full">
            <TabsList aria-label="Info tabs" className="my-5">
              <TabsTrigger value="credit">Credit Info</TabsTrigger>
              <TabsTrigger value="additional">Additional Info</TabsTrigger>
            </TabsList>
            <TabsContent value="credit">
              <div className="w-full md:max-w-[600px] grid grid-cols-1 md:grid-cols-2 gap-6">
                <div className="flex flex-col gap-3">
                  <FormField
                    control={form.control}
                    rules={{ valueAsNumber: true }}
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
                          <ButtonGroup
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
                  rules={{
                    pattern: {
                      value: /^[A-Z0-9._%+-]+@[A-Z0-9.-]+\.[A-Z]{2,4}$/i,
                      message: "Please enter a valid email address",
                    },
                  }}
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
                {additionalFields.map(
                  ({ fieldName, fieldType, fieldLabel }) => {
                    return (
                      <FormField
                        key={fieldName}
                        control={form.control}
                        name={`${fieldName}`}
                        defaultValue={fieldType === "number" ? 0 : ""}
                        render={({ field }) => (
                          <FormItem className="relative group">
                            <FormLabel className="capitalize pr-4">
                              {fieldLabel}
                            </FormLabel>
                            <FormControl>
                              {fieldType === "date" ? (
                                <DatePicker
                                  date={field.value}
                                  setDate={field.onChange}
                                />
                              ) : (
                                <Input
                                  placeholder={`Enter ${fieldName}`}
                                  type={fieldType}
                                  {...field}
                                />
                              )}
                            </FormControl>
                            <FormMessage />
                            <span
                              onClick={() => removeAdditionalField(fieldName)}
                              aria-hidden="true"
                              aria-label="Close Icon"
                              className="absolute top-0 hidden group-hover:block right-0 cursor-pointer"
                            >
                              <CrossIcon />
                            </span>
                          </FormItem>
                        )}
                      />
                    );
                  }
                )}
              </div>
              <Button
                type="button"
                onClick={() => {
                  openCustomFieldModal();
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
