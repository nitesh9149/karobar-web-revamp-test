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
  SelectInput,
  ImageUpload,
  Input,
  InputwithIcons,
} from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { useState } from "react";
import { CrossIcon, PlusIcon } from "@/components/icons";
import { Label } from "../ui/label";
import { ButtonRadioGroup, ButtonRadioItem } from "../ui/button-radio-group";
import {
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "../ui/dialog";
import { usePartyCategories } from "@/query-mutations/parties";

export const AddPartyForm = ({
  openCustomFieldModal,
  additionalFields,
  removeAdditionalField,
  currentTab,
  changeTab,
  form,
  ...props
}) => {
  const [isImageInputDisabled, setImageInputDisabled] = useState(false);
  const [isPartyCategoryDisabled, setPartyCategoryDisabled] = useState(false);

  function onSubmit(values) {
    const { fullName, phoneNumber, partyType, openingBalance } = values;
    const formData = new FormData();

    formData.append("name", fullName);
    phoneNumber && formData.append("phone_number", phoneNumber);
    formData.append("party_type", partyType);
    formData.append("opening_balance", openingBalance);

    console.log({ fullName, phoneNumber });
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center md:items-start self-stretch gap-7">
              {!isImageInputDisabled && (
                <FormField
                  control={form.control}
                  name="userImage"
                  render={({ field: { value, onChange } }) => (
                    <FormItem>
                      <FormControl>
                        <ImageUpload
                          value={value}
                          onChange={(file) => {
                            onChange(file);
                          }}
                          type="file"
                          accept="image/*"
                        />
                      </FormControl>
                    </FormItem>
                  )}
                />
              )}
              <div className="w-full grid lg:grid-cols-2 gap-6">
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
                        <Input
                          intent="transparent"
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
                  name="phoneNumber"
                  aria-required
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
                          intent="transparent"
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
                        <PartyCategorySelect
                          value={field.value}
                          onChange={field.onChange}
                        />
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
                      <Label id="partyTypeDesc">Party Type</Label>
                      <ButtonRadioGroup
                        value={field.value}
                        aria-labelledby="partyTypeDesc"
                        onValueChange={field.onChange}
                      >
                        {partyTypes.map(({ label, value }) => (
                          <ButtonRadioItem
                            intent={
                              field.value === value
                                ? "primaryAccentBordered"
                                : "neutralAccent"
                            }
                            size="2"
                            key={value}
                            value={value}
                          >
                            {label}
                          </ButtonRadioItem>
                        ))}
                      </ButtonRadioGroup>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
            <Tabs
              value={currentTab}
              onValueChange={changeTab}
              className="w-full"
            >
              <TabsList aria-label="Info tabs" className="my-6">
                <TabsTrigger value="credit">Credit Info</TabsTrigger>
                <TabsTrigger value="additional">Additional Info</TabsTrigger>
              </TabsList>
              <TabsContent value="credit">
                <div className="w-full md:max-w-[600px] grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-3">
                    <FormField
                      control={form.control}
                      rules={{ valueAsNumber: true }}
                      defaultValue=""
                      name="openingBalance"
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>Opening Balance</FormLabel>
                          <FormControl>
                            <InputwithIcons
                              intent="transparent"
                              startIcon={
                                <span className="text-16 text-default">
                                  Rs.
                                </span>
                              }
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
                          <Label id="paymentTypeDesc" className="sr-only">
                            Payment Type
                          </Label>
                          <ButtonRadioGroup
                            value={field.value}
                            aria-labelledby="paymentTypeDesc"
                            onValueChange={field.onChange}
                          >
                            {paymentTypes.map(({ label, value }) => (
                              <ButtonRadioItem
                                intent={
                                  field.value === value
                                    ? "primaryAccentBordered"
                                    : "neutralAccent"
                                }
                                size="2"
                                key={value}
                                value={value}
                              >
                                {label}
                              </ButtonRadioItem>
                            ))}
                          </ButtonRadioGroup>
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
                        <DatePicker
                          date={field.value}
                          setDate={field.onChange}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </TabsContent>
              <TabsContent value="additional">
                <div className="w-full md:max-w-[600px] grid grid-cols-1 lg:grid-cols-2 gap-6 mb-4">
                  <FormField
                    control={form.control}
                    name="partyAddress"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Party&apos;s Address</FormLabel>
                        <FormControl>
                          <Input
                            intent="transparent"
                            placeholder="Enter party's address"
                            {...field}
                          />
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
                          <Input
                            intent="transparent"
                            placeholder="Enter party's email"
                            {...field}
                          />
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
                                    intent="transparent"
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
                                className="absolute top-0 hidden group-hover:block text-icon-icon hover:text-icon-hover right-0 cursor-pointer"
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
                  onClick={() => {
                    openCustomFieldModal();
                  }}
                  iconStart={PlusIcon}
                  intent="plain"
                >
                  Add Custom Field
                </Button>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          <Button intent="outline">Save & New</Button>
          <Button intent="primary" type="submit">
            Save Party
          </Button>
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

function PartyCategorySelect({ value, onChange }) {
  const { data } = usePartyCategories();
  return (
    <SelectInput
      placeholder="Select Party Category"
      options={partyCategories}
      value={value}
      onChange={(value) => onChange(value)}
    />
  );
}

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
