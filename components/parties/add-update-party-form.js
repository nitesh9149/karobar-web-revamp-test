import {
  Button,
  ButtonAsInput,
  ButtonWithLoader,
} from "@/components/ui/button";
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
  ImageUpload,
  Input,
  InputwithIcons,
} from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { ChevronLeft, PlusIcon } from "@/components/icons";
import { Label } from "../ui/label";
import { ButtonRadioGroup, ButtonRadioItem } from "../ui/button-radio-group";
import {
  Dialog,
  DialogClose,
  DialogContentBordered,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
  DialogTrigger,
} from "../ui/dialog";
import {
  useCreateParty,
  usePartyCategories,
  usePartyDetail,
  usePartySettings,
  useUpdateParty,
} from "@/query-mutations/parties";
import { Fragment, forwardRef, useState } from "react";
import { format } from "date-fns";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import { IconButton } from "../ui/icon-button";
import { CustomFieldForm } from "./custom-field-form";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "../ui/command";

const TO_GIVE = "toGive";
const TO_RECIEVE = "toRecieve";

const paymentTypes = [
  { label: "To Give", value: TO_GIVE },
  { label: "To Receive", value: TO_RECIEVE },
];

export const AddEditPartyForm = ({
  mode = "add",
  customFieldDialogOpen,
  setCustomFieldDialogOpen,
  ...props
}) => {
  const router = useRouter();
  const partyId = router.query.id;
  const isEditMode = mode === "edit";

  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);

  const partySettingQuery = usePartySettings();
  const partyDetailQuery = usePartyDetail(partyId, { enabled: isEditMode });

  const partyDetail = isEditMode ? partyDetailQuery?.data : undefined;
  const partySpecificCustomFields = partyDetail?.meta?.custom_fields;

  const form = useForm({
    defaultValues: {
      fullName: partyDetail?.name || "",
      userImage: partyDetail?.image || null,
      partyCategory: partyDetail?.category || null,
      phoneNumber: partyDetail?.phone_number || "",
      partyType: partyDetail?.party_type ?? "customer",
      paymentType: +partyDetail?.opening_balance > 0 ? "toRecieve" : "toGive",
      partyAddress: partyDetail?.meta?.address ?? "",
      partyEmail: partyDetail?.meta?.email ?? "",
      asOfDate: partyDetail?.opening_date
        ? new Date(partyDetail?.opening_date)
        : "",
      openingBalance: partyDetail?.opening_balance
        ? partyDetail.opening_balance < 0
          ? +partyDetail.opening_balance.toString().slice(1)
          : +partyDetail.opening_balance
        : 0,
      ...(isEditMode
        ? partySpecificCustomFields?.reduce((acc, curr) => {
            acc[curr.field_name] = curr.field_value;
            return acc;
          }, {})
        : {}),
    },
  });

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

  function onSubmit(values) {
    const {
      fullName,
      phoneNumber,
      partyType,
      openingBalance,
      userImage,
      partyEmail,
      partyCategory,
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

    ((isEditMode &&
      (partySettingQuery?.data?.upload_party_image || partyDetail?.image)) ||
      partySettingQuery?.data?.upload_party_image) &&
      userImage &&
      typeof userImage !== "string" &&
      formData.append("image", userImage);

    partySettingQuery?.data?.party_category &&
      formData.append("category", partyCategory);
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

    if (isEditMode) {
      updatePartyMutation.mutate(formData);
    } else {
      createPartyMutation.mutate(formData);
    }
  }

  const customFields = partySettingQuery?.data?.custom_fields;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center md:items-start self-stretch gap-7">
              {(isEditMode &&
                (partySettingQuery?.data?.upload_party_image ||
                  partyDetail?.image)) ||
              partySettingQuery?.data?.upload_party_image ? (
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
              ) : null}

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

                {partySettingQuery?.data?.party_category && (
                  <FormField
                    control={form.control}
                    name="partyCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Party Category</FormLabel>
                        <PartyCategoryComboBox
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

                  {(isEditMode ? partySpecificCustomFields : customFields)?.map(
                    ({ idx, field_name, field_type }) => {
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
                            </FormItem>
                          )}
                        />
                      );
                    }
                  )}
                </div>
                <Dialog
                  open={customFieldDialogOpen}
                  onOpenChange={setCustomFieldDialogOpen}
                >
                  <DialogTrigger asChild>
                    <Button className="p-0" iconStart={PlusIcon} intent="plain">
                      Add Custom Field
                    </Button>
                  </DialogTrigger>

                  <DialogContentBordered
                    title="Add Custom Field"
                    className="max-w-[420px]"
                    leadingNode={
                      <DialogClose asChild>
                        <IconButton intent="ghost" label="Back to Add Parties">
                          <ChevronLeft />
                        </IconButton>
                      </DialogClose>
                    }
                  >
                    <CustomFieldForm
                      afterSuccess={() => {
                        setCustomFieldDialogOpen(false);
                      }}
                    />
                  </DialogContentBordered>
                </Dialog>
              </TabsContent>
            </Tabs>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          {mode === "edit" ? (
            <Fragment>
              <Button intent="outline">Cancel</Button>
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

const PartyCategoryComboBox = forwardRef(({ value, onChange }, ref) => {
  const [open, setOpen] = useState(false);
  const partyCategoriesQuery = usePartyCategories();

  const displayValue = partyCategoriesQuery?.data?.find(
    (partyCategory) => partyCategory.idx === value
  )?.name;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput
            ref={ref}
            displayValue={displayValue}
            intent="transparent"
          >
            {displayValue ?? "Select Party Category"}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder="Search Party Category" />
          <CommandEmpty>No Party Category Found</CommandEmpty>
          <CommandList>
            {partyCategoriesQuery?.data?.map((partyCategory) => {
              const isSelected = partyCategory.idx === value;
              return (
                <CommandItem
                  key={partyCategory.idx}
                  value={partyCategory.name}
                  onSelect={() => {
                    setOpen(false);
                    onChange(isSelected ? "" : partyCategory.idx);
                  }}
                >
                  <CommandItemIndicator />
                  {partyCategory.name}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

PartyCategoryComboBox.displayName = "PartyCategoryComboBox";

const partyTypes = [
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];
