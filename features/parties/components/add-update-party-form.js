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
  Input,
  PhoneNumberInput,
  PositiveDecimalInput,
} from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Label } from "@/components/ui/label";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import {
  DialogClose,
  DialogContentBorderedScrollableArea,
  DialogFooterBordered,
} from "@/components/ui/dialog";
import { Fragment, forwardRef, useEffect, useState } from "react";
import { formatISO } from "date-fns";
import { useRouter } from "next/router";
import { useForm } from "react-hook-form";
import { useFeatureSetting } from "@/context/feature-setting";
import { useShallow } from "zustand/react/shallow";
import { useToast } from "@/hooks/use-toast";
import {
  usePartyDetail,
  usePartyCategories,
  useCreateOrUpdateParty,
} from "../queries-mutations";
import { ImageUpload } from "@/components/image-upload";
import {
  Combobox,
  ComboboxContent,
  ComboboxEmpty,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import { useDebounce } from "@/hooks/use-debounce";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "@/components/ui/command";

const TO_GIVE = "To Give";
const TO_RECIEVE = "To Recieve";

export const paymentTypes = [
  { label: "To Give", value: TO_GIVE },
  { label: "To Receive", value: TO_RECIEVE },
];

export const AddEditPartyForm = ({
  editMode,
  customFieldDialogOpen,
  setCustomFieldDialogOpen,
  afterSuccess,
  ...props
}) => {
  const router = useRouter();
  const partyId = router.query.id;
  const { toast } = useToast();

  const { uploadPartyImage, partyCategory } = useFeatureSetting(
    useShallow((state) => ({
      uploadPartyImage: state.partySettings.uploadPartyImage,
      partyCategory: state.partySettings.partyCategory,
    }))
  );

  const partyDetailQuery = usePartyDetail(partyId, { enabled: editMode });
  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);
  const partyDetail = editMode ? partyDetailQuery?.data : undefined;
  const partySpecificCustomFields = partyDetail?.meta?.custom_fields;

  const form = useForm({
    defaultValues: {
      fullName: partyDetail?.name || "",
      userImage: partyDetail?.image || null,
      partyCategory: partyDetail?.category || null,
      phoneNumber: partyDetail?.phone_number || "",
      partyType: partyDetail?.party_type ?? "customer",
      paymentType: +partyDetail?.opening_balance > 0 ? TO_RECIEVE : TO_GIVE,
      partyAddress: partyDetail?.address ?? "",
      partyEmail: partyDetail?.meta?.email ?? "",
      asOfDate: partyDetail?.opening_date
        ? new Date(partyDetail?.opening_date)
        : new Date(),
      openingBalance: partyDetail?.opening_balance
        ? partyDetail.opening_balance < 0
          ? +partyDetail.opening_balance.toString().slice(1)
          : +partyDetail.opening_balance
        : "",
      ...(editMode
        ? partySpecificCustomFields?.reduce((acc, curr) => {
            acc[curr.field_name] = curr.field_value;
            return acc;
          }, {})
        : {}),
    },
  });

  const createOrUpdateMutation = useCreateOrUpdateParty({
    editMode,
    onSuccess: (data) => {
      toast({
        title: `Party ${editMode ? "updated" : "added"} successfully!`,
        description: `${data.name} has been ${
          editMode ? "updated successfully!" : `added as a ${data.party_type}`
        }`,
      });
      if (saveAndAddNewMode) {
        form.reset();
        setSaveAndAddNewMode(false);
      } else {
        afterSuccess();
      }
    },

    onError: (error) => {
      const errorObj = error?.response?.data?.detail;
      const backEndFrontendMap = {
        name: "fullName",
        phone_number: "phoneNumber",
      };
      for (let key of Object.keys(errorObj)) {
        form.setError(
          backEndFrontendMap[key],
          {
            type: "custom",
            message: errorObj[key][0],
          },
          { shouldFocus: true }
        );
      }
    },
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

    // const addValueOnCustomFields = customFields.map((customField) => ({
    //   ...customField,
    //   field_value: values[customField.field_name],
    // }));

    const formData = new FormData();

    const debitOrCredit =
      paymentType === TO_GIVE ? "-" : paymentType === TO_RECIEVE ? "+" : null;

    ((editMode && partyDetail?.image) || uploadPartyImage) &&
      typeof userImage !== "string" &&
      formData.append("image", userImage ?? "");

    partyCategory && formData.append("category", partyCategory);
    formData.append("name", fullName);
    phoneNumber && formData.append("phone_number", phoneNumber);
    formData.append("party_type", partyType);
    formData.append("address", partyAddress);
    !editMode &&
      formData.append("opening_balance", debitOrCredit + (openingBalance || 0));
    asOfDate && formData.append("opening_date", formatISO(asOfDate));
    formData.append("share_link", true);

    formData.append(
      "meta",
      JSON.stringify({
        ...(partyEmail ? { email: partyEmail } : {}),
        // ...(partyAddress ? { address: partyAddress } : {}),
        // custom_fields: addValueOnCustomFields,
      })
    );

    createOrUpdateMutation.mutate(editMode ? formData : { formData });
  }

  // const customFields = partySettings.customFields;

  const { setFocus } = form;
  // Input's have to registered first, Only then we can use setFocus
  //  to focus a particular input. For further information
  //  see the following discussions
  // https://github.com/orgs/react-hook-form/discussions/9707
  useEffect(() => {
    if (!saveAndAddNewMode) {
      setFocus("fullName");
    }
  }, [setFocus, saveAndAddNewMode]);

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center md:items-start self-stretch gap-7">
              {(editMode && partyDetail?.image) || uploadPartyImage ? (
                <FormField
                  control={form.control}
                  name="userImage"
                  render={({ field: { value, onChange } }) => (
                    <FormItem>
                      <FormControl>
                        <ImageUpload
                          value={value}
                          onChange={(file) => onChange(file)}
                          type="file"
                          accept="image/*"
                          btnClassName="bg-transparent"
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
                    required: "Full name is required",
                  }}
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Full Name*</FormLabel>
                      <FormControl>
                        <Input
                          autoFocus
                          maxLength="100"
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
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>Phone Number</FormLabel>
                      <FormControl>
                        <PhoneNumberInput
                          intent="transparent"
                          placeholder="Enter party phone no."
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {partyCategory && (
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
              className="w-full"
              defaultValue={editMode ? "additional" : "credit"}
            >
              <TabsList aria-label="Info tabs" className="mt-2 mb-8">
                {!editMode && (
                  <TabsTrigger value="credit">Credit Info</TabsTrigger>
                )}
                <TabsTrigger value="additional">Additional Info</TabsTrigger>
              </TabsList>

              {!editMode && (
                <TabsContent value="credit">
                  <div className="w-full md:max-w-[600px] grid grid-cols-1 lg:grid-cols-2 gap-6">
                    <div className="flex flex-col gap-3">
                      <FormField
                        control={form.control}
                        name="openingBalance"
                        render={({ field }) => (
                          <FormItem>
                            <FormLabel>Opening Balance</FormLabel>
                            <FormControl>
                              <PositiveDecimalInput
                                startIcon="Rs."
                                intent="transparent"
                                placeholder="eg. 0"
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
                        render={({ field }) => {
                          return (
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
                          );
                        }}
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
              )}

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

                  {/* {(editMode ? partySpecificCustomFields : customFields)?.map(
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
                  )} */}
                </div>
                {/* <Dialog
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
                </Dialog> */}
              </TabsContent>
            </Tabs>
          </div>
        </DialogContentBorderedScrollableArea>
        <DialogFooterBordered>
          {editMode ? (
            <Fragment>
              <DialogClose asChild>
                <Button intent="outline">Cancel</Button>
              </DialogClose>

              <ButtonWithLoader
                type="submit"
                disabledAndLoading={createOrUpdateMutation.isPending}
              >
                Update Details
              </ButtonWithLoader>
            </Fragment>
          ) : (
            <Fragment>
              <ButtonWithLoader
                type="submit"
                onClick={() => setSaveAndAddNewMode(false)}
                disabledAndLoading={
                  !saveAndAddNewMode && createOrUpdateMutation.isPending
                }
              >
                Save Party
              </ButtonWithLoader>
              <ButtonWithLoader
                type="submit"
                intent="outline"
                className="-order-1"
                onClick={() => setSaveAndAddNewMode(true)}
                disabledAndLoading={
                  saveAndAddNewMode && createOrUpdateMutation.isPending
                }
              >
                Save & New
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

export const partyTypes = [
  { label: "Customer", value: "customer" },
  { label: "Supplier", value: "supplier" },
];
