import { Button, ButtonWithLoader } from "@/components/ui/button";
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
import { PlusIcon } from "@/components/icons";
import { Label } from "../ui/label";
import { ButtonRadioGroup, ButtonRadioItem } from "../ui/button-radio-group";
import {
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "../ui/dialog";
import {
  useCreateParty,
  usePartyCategories,
  useUpdateParty,
} from "@/query-mutations/parties";
import { Fragment, useState } from "react";
import { format } from "date-fns";
import { usePartyCustomFields } from "../settings/parties/custom-field-items";
import { useRouter } from "next/router";

const TO_GIVE = "toGive";
const TO_RECIEVE = "toRecieve";

const paymentTypes = [
  { label: "To Give", value: TO_GIVE },
  { label: "To Receive", value: TO_RECIEVE },
];

export const AddEditPartyForm = ({
  mode,
  openCustomFieldModal,
  onSuccessfullPartyCreate,
  form,
  ...props
}) => {
  const router = useRouter();
  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);

  const partyId = router.query.id;
  const { data } = usePartyCustomFields();

  const onErrorCallback = (error) => {
    const errorObj = error?.response?.data?.detail;
    const backEndFrontendMap = { name: "fullName" };

    for (let key of Object.keys(errorObj)) {
      form.setError(backEndFrontendMap[key], {
        type: "custom",
        message: errorObj[key][0],
      });
    }
  };

  const updatePartyMutation = useUpdateParty(partyId, {
    onSuccess: () => {
      onSuccessfullPartyCreate();
    },
    onError: onErrorCallback,
  });

  const createPartyMutation = useCreateParty({
    onSuccess: () => {
      if (saveAndAddNewMode) {
        form.reset();
        setSaveAndAddNewMode(false);
      } else {
        onSuccessfullPartyCreate();
      }
    },
    onError: onErrorCallback,
  });

  const customFields = data?.custom_fields;

  function onSubmit(values) {
    const {
      fullName,
      phoneNumber,
      partyType,
      openingBalance,
      partyEmail,
      partyAddress,
      paymentType,
      asOfDate,
    } = values;

    const addValueOnCustomFields = customFields.map((customField) => ({
      ...customField,
      field_value: values[customField.field_name],
    }));

    const formData = new FormData();

    const debitOrCredit =
      paymentType === TO_GIVE ? "-" : paymentType === TO_RECIEVE ? "+" : null;

    formData.append("name", fullName);
    phoneNumber && formData.append("phone_number", phoneNumber);
    formData.append("party_type", partyType);
    formData.append("opening_balance", debitOrCredit + openingBalance);
    asOfDate &&
      formData.append("opening_date", format(new Date(asOfDate), "yy-MM-dd"));
    formData.append("share_link", true);
    formData.append(
      "meta",
      JSON.stringify({
        ...(partyEmail ? { email: partyEmail } : {}),
        ...(partyAddress ? { address: partyAddress } : {}),
        custom_fields: addValueOnCustomFields,
      })
    );

    if (mode === "edit") {
      updatePartyMutation.mutate(formData);
    } else {
      createPartyMutation.mutate(formData);
    }
  }

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center md:items-start self-stretch gap-7">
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

                {/* <FormField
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
                  /> */}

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
            <Tabs defaultValue="credit" className="w-full">
              <TabsList aria-label="Info tabs" className="my-6">
                <TabsTrigger value="credit">Credit Info</TabsTrigger>
                <TabsTrigger value="additional">Additional Info</TabsTrigger>
              </TabsList>
              <TabsContent value="credit">
                <div className="w-full md:max-w-[600px] grid grid-cols-1 lg:grid-cols-2 gap-6">
                  <div className="flex flex-col gap-3">
                    <FormField
                      control={form.control}
                      defaultValue=""
                      name="openingBalance"
                      rules={{
                        valueAsNumber: true,
                      }}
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

                  {customFields?.map(({ idx, field_name, field_type }) => {
                    return (
                      <FormField
                        key={idx}
                        control={form.control}
                        name={`${field_name}`}
                        defaultValue={field_type === "number" ? 0 : ""}
                        render={({ field }) => (
                          <FormItem className="relative group">
                            <FormLabel className="capitalize pr-4">
                              {field_name}
                            </FormLabel>
                            <FormControl>
                              {field_type === "date" ? (
                                <DatePicker
                                  date={field.value}
                                  setDate={field.onChange}
                                />
                              ) : (
                                <Input
                                  intent="transparent"
                                  placeholder={`Enter ${field_name}`}
                                  type={field_type}
                                  {...field}
                                />
                              )}
                            </FormControl>
                            <FormMessage />

                            {/* <span
                              onClick={() => removeAdditionalField(fieldName)}
                              aria-hidden="true"
                              aria-label="Close Icon"
                              className="absolute top-0 hidden group-hover:block text-icon-icon hover:text-icon-hover right-0 cursor-pointer"
                            >
                              <CrossIcon />
                            </span> */}
                          </FormItem>
                        )}
                      />
                    );
                  })}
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
          {mode === "edit" ? (
            <Fragment>
              <Button intent="outline" type="submit" onClick={() => {}}>
                Cancel
              </Button>
              <ButtonWithLoader
                type="submit"
                disabledAndLoading={updatePartyMutation.isPending}
              >
                Update Details
              </ButtonWithLoader>
            </Fragment>
          ) : (
            <Fragment>
              <ButtonWithLoader
                intent="outline"
                type="submit"
                onClick={() => setSaveAndAddNewMode(true)}
                disabledAndLoading={
                  saveAndAddNewMode && createPartyMutation.isPending
                }
              >
                Save & New
              </ButtonWithLoader>
              <ButtonWithLoader
                type="submit"
                onClick={() => setSaveAndAddNewMode(false)}
                disabledAndLoading={
                  !saveAndAddNewMode && createPartyMutation.isPending
                }
              >
                Save Party
              </ButtonWithLoader>
            </Fragment>
          )}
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

const partyCategories = [
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];
