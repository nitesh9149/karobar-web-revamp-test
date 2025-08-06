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
  Input,
  PanNumberInput,
  PhoneNumberInput,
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
import { useShallow } from "zustand/react/shallow";
import { useToast } from "@/hooks/use-toast";
import {
  usePartyDetail,
  usePartyCategories,
  useCreateOrUpdateParty,
  useCreateOrUpdatePartyCategory,
} from "../queries-mutations";
import { ImageUpload } from "@/components/image-upload";
import {
  Combobox,
  ComboboxContent,
  ComboboxInput,
  ComboboxItem,
  ComboboxLoader,
} from "@/components/ui/combobox";
import { useDebounce } from "@/hooks/use-debounce";
import { PlusIcon } from "@/components/icons";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import {
  PARTY_OPENING_BALANCE_TYPE,
  PARTY_OPENING_BALANCE_TYPES,
} from "../constants";
import { calculateBalanceType } from "../utils";
import { InputWithCurrencyPrefix } from "@/components/input-with-currency-prefix";
import { useBusinessStore } from "@/stores/business";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { useUserStore } from "@/stores/user";
import mixpanel from "@/lib/mixpanel";
import { debounceMixpanelTracking } from "@/utils";
import { useTranslation } from "@/lib/next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";

const CUSTOMER = "customer";
const SUPPLIER = "supplier";

const partyTypes = [
  { label: "customer", value: CUSTOMER },
  { label: "supplier", value: SUPPLIER },
];

function usePartySchema() {
  const { t } = useTranslation();
  return z
    .object({
      fullName: z.string().min(1, { message: t("partyNameRequired") }),
      partyEmail: z.union([
        z.literal(""),
        z.string().email({ message: t("enterValidEmailAddress") }),
      ]),
    })
    .passthrough();
}

const AddEditPartyForm = ({
  saveAndAddNew = true,
  redirectAfter = true,
  editMode,
  customFieldDialogOpen,
  setCustomFieldDialogOpen,
  afterSuccess,
  ...props
}) => {
  const router = useRouter();
  const { toast } = useToast();
  const partyId = router.query.id;
  const { t } = useTranslation();
  const [saveAndAddNewMode, setSaveAndAddNewMode] = useState(false);
  const country = useUserCountry();

  const { isPersonalFinance, uploadPartyImage, partyCategory } =
    useBusinessStore(
      useShallow((state) => ({
        isPersonalFinance: state.business.isPersonalFinance,
        uploadPartyImage: state.settings.partySettings.uploadPartyImage,
        partyCategory: state.settings.partySettings.partyCategory,
      })),
    );

  const partyDetailQuery = usePartyDetail(partyId, { enabled: editMode });
  const partyDetail = editMode ? partyDetailQuery?.data : undefined;
  const isPermissionCreateCustomer = useStaffPermissionCheck("create_customer");
  const isPermissionCreateSupplier = useStaffPermissionCheck("create_supplier");

  const partyTypesByPermissions =
    !isPermissionCreateCustomer && !editMode
      ? partyTypes.filter((type) => type.value === SUPPLIER)
      : !isPermissionCreateSupplier && !editMode
        ? partyTypes.filter((type) => type.value === CUSTOMER)
        : partyTypes;

  // const partySpecificCustomFields = partyDetail?.meta?.custom_fields;

  const defaultPartyType = !isPermissionCreateCustomer ? SUPPLIER : CUSTOMER;
  const partySchema = usePartySchema();

  const form = useForm({
    resolver: zodResolver(partySchema),
    defaultValues: {
      fullName: partyDetail?.name || "",
      userImage: partyDetail?.party_image || null,
      partyCategory: {
        idx: partyDetail?.category || null,
        name: partyDetail?.category_name || "",
      },
      phoneNumber: partyDetail?.phone_number || "",
      partyType: partyDetail?.party_type ?? defaultPartyType,
      panNo: partyDetail?.pan_number || "",
      paymentType: calculateBalanceType(+partyDetail?.opening_balance),
      partyAddress: partyDetail?.address ?? "",
      partyEmail: partyDetail?.email ?? "",
      asOfDate: partyDetail?.opening_date
        ? new Date(partyDetail?.opening_date)
        : new Date(),
      openingBalance: partyDetail?.opening_balance
        ? partyDetail.opening_balance < 0
          ? +partyDetail.opening_balance.toString().slice(1)
          : +partyDetail.opening_balance
        : "",

      // ...(editMode
      //   ? partySpecificCustomFields?.reduce((acc, curr) => {
      //       acc[curr.field_name] = curr.field_value;
      //       return acc;
      //     }, {})
      //   : {}),
    },
  });

  const createOrUpdateMutation = useCreateOrUpdateParty({
    editMode,
    onSuccess: (data) => {
      if (!editMode) {
        mixpanel.trackCreateParty({
          type: data.party_type,
          email: data.email,
          address: data.address,
          category: data.category_name,
          image: data.party_image,
          openingBalanceAmount: data.opening_balance,
          panNumber: data.pan_number,
          saveAndAddNew: saveAndAddNewMode,
        });
      }

      toast({
        title: t(`party${editMode ? "Updated" : "Added"}`),
        description: t(`party${editMode ? "Updated" : "Added"}Desc`, {
          name: data.name,
          type: data.party_type,
        }),
      });

      if (saveAndAddNewMode) {
        form.reset();
      } else {
        if (redirectAfter) {
          router.push(`/parties/${data.idx}`);
        }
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
          { shouldFocus: true },
        );
      }
    },
  });

  function onSubmit(values) {
    const {
      fullName,
      phoneNumber,
      panNo,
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
      paymentType === PARTY_OPENING_BALANCE_TYPE.toGive
        ? "-"
        : paymentType === PARTY_OPENING_BALANCE_TYPE.toReceive
          ? "+"
          : null;

    const isPartyImageUrl = typeof userImage === "string";

    showPartyImageUpload &&
      !isPartyImageUrl &&
      formData.append("image", userImage ?? "");

    showPartyCategory && formData.append("category", partyCategory?.idx ?? "");
    formData.append("name", fullName);
    formData.append("phone_number", phoneNumber);
    formData.append("party_type", partyType);
    formData.append("email", partyEmail);
    formData.append("address", partyAddress);
    !editMode &&
      formData.append("opening_balance", debitOrCredit + (openingBalance || 0));
    asOfDate && formData.append("opening_date", formatISO(asOfDate));
    country.enablePan && formData.append("pan_number", panNo);
    formData.append("share_link", true);

    // formData.append(
    //   "meta",
    //   JSON.stringify({
    //     custom_fields: addValueOnCustomFields,
    //   })
    // );

    const deletePartyImage =
      !isPartyImageUrl && showPartyImageUpload && userImage === null;

    createOrUpdateMutation.mutate({
      formData,
      // We only want to send delete_image params on edit mode
      params: editMode
        ? {
            delete_image: deletePartyImage,
          }
        : {},
    });
  }

  // const customFields = partySettings.customFields;

  const { setFocus } = form;

  useEffect(() => {
    if (saveAndAddNewMode && createOrUpdateMutation.isSuccess) {
      setFocus("fullName");
    }
  }, [createOrUpdateMutation.isSuccess, setFocus, saveAndAddNewMode]);

  const hasErrorInAdditionalFieldsTab = form.formState.errors.partyEmail;

  const showPartyImageUpload =
    (editMode && partyDetail?.party_image) || uploadPartyImage;

  const showPartyCategory =
    (editMode && partyDetail?.category) || partyCategory;

  return (
    <Form {...form}>
      <form onSubmit={form.handleSubmit(onSubmit)} {...props}>
        <DialogContentBorderedScrollableArea>
          <div className="space-y-6">
            <div className="flex flex-col md:flex-row items-center md:items-start self-stretch gap-7">
              {showPartyImageUpload ? (
                <FormField
                  control={form.control}
                  name="userImage"
                  render={({ field: { value, onChange } }) => (
                    <FormItem>
                      <FormControl>
                        <ImageUpload
                          value={value}
                          onChange={onChange}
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
                  render={({ field }) => {
                    return (
                      <FormItem>
                        <FormLabel>{t("fullName")}*</FormLabel>
                        <FormControl>
                          <Input
                            autoFocus
                            maxLength="100"
                            intent="transparent"
                            placeholder="enterNameOfParty"
                            {...field}
                          />
                        </FormControl>

                        <FormMessage />
                      </FormItem>
                    );
                  }}
                />
                <FormField
                  control={form.control}
                  name="phoneNumber"
                  aria-required
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t("phoneNumber")}</FormLabel>
                      <FormControl>
                        <PhoneNumberInput
                          minLength={7}
                          maxLength={20}
                          intent="transparent"
                          placeholder="enterPartyPhoneNumber"
                          {...field}
                        />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />

                {showPartyCategory && (
                  <FormField
                    control={form.control}
                    name="partyCategory"
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("partyCategory")}</FormLabel>
                        <PartyCategoryCombobox
                          value={field.value}
                          onChange={field.onChange}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}

                {!isPersonalFinance && (
                  <FormField
                    control={form.control}
                    name="partyType"
                    render={({ field }) => (
                      <FormItem>
                        <Label>{t("partyType")}</Label>
                        <ButtonRadioGroup
                          value={field.value}
                          onValueChange={(value) => {
                            const partyTypeMappingsToPaymentType = {
                              [CUSTOMER]: PARTY_OPENING_BALANCE_TYPE.toReceive,
                              [SUPPLIER]: PARTY_OPENING_BALANCE_TYPE.toGive,
                            };

                            field.onChange(value);
                            form.setValue(
                              "paymentType",
                              partyTypeMappingsToPaymentType[value],
                            );
                          }}
                        >
                          {partyTypesByPermissions.map(({ label, value }) => (
                            <ButtonRadioItem
                              size="2"
                              key={value}
                              value={value}
                              intent={
                                field.value === value
                                  ? "primaryAccentBordered"
                                  : "neutralAccent"
                              }
                            >
                              {t(label)}
                            </ButtonRadioItem>
                          ))}
                        </ButtonRadioGroup>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                )}
              </div>
            </div>

            <Tabs
              className="w-full"
              defaultValue={editMode ? "additional" : "credit"}
            >
              <TabsList className="mt-2 mb-8">
                {!editMode && (
                  <TabsTrigger value="credit">{t("creditInfo")}</TabsTrigger>
                )}

                <TabsTrigger
                  value="additional"
                  error={Boolean(hasErrorInAdditionalFieldsTab)}
                >
                  {t("additionalInfo")}
                </TabsTrigger>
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
                            <FormLabel>{t("openingBalance")}</FormLabel>
                            <FormControl>
                              <InputWithCurrencyPrefix
                                autoComplete="off"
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
                              <Label className="sr-only">Payment Type</Label>
                              <ButtonRadioGroup
                                value={field.value}
                                onValueChange={field.onChange}
                              >
                                {PARTY_OPENING_BALANCE_TYPES.map(
                                  ({ label, value }) => (
                                    <ButtonRadioItem
                                      size="2"
                                      key={value}
                                      value={value}
                                      intent={
                                        field.value === value
                                          ? "primaryAccentBordered"
                                          : "neutralAccent"
                                      }
                                    >
                                      {t(label)}
                                    </ButtonRadioItem>
                                  ),
                                )}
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
                          <FormLabel>{t("asOfDate")}</FormLabel>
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
                        <FormLabel>{t("address")}</FormLabel>
                        <FormControl>
                          <Input
                            maxLength="100"
                            intent="transparent"
                            placeholder="enterPartyAddress"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                  <FormField
                    name="partyEmail"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("email")}</FormLabel>
                        <FormControl>
                          <Input
                            maxLength="254"
                            intent="transparent"
                            placeholder="enterPartyEmail"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {country.enablePan && (
                    <FormField
                      name="panNo"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t("panNumberTerm")}</FormLabel>
                          <FormControl>
                            <PanNumberInput
                              intent="transparent"
                              placeholder="enterPanNo"
                              {...field}
                              onChange={field.onChange}
                            />
                            {/* <Input
                              min="0"
                              type="number"
                              intent="transparent"
                              placeholder="enterPanNo"
                              {...field}
                              onChange={(e) =>
                                field.onChange(e.target.value.slice(0, 9))
                              }
                            />*/}
                          </FormControl>
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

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
                <Button intent="outline">{t("cancel")}</Button>
              </DialogClose>

              <ButtonWithLoader
                type="submit"
                disabledAndLoading={createOrUpdateMutation.isPending}
              >
                {t("updateDetails")}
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
                {t("saveParty")}
              </ButtonWithLoader>
              {saveAndAddNew && (
                <ButtonWithLoader
                  type="submit"
                  intent="outline"
                  className="-order-1"
                  onClick={() => setSaveAndAddNewMode(true)}
                  disabledAndLoading={
                    saveAndAddNewMode && createOrUpdateMutation.isPending
                  }
                >
                  {t("saveAndNew")}
                </ButtonWithLoader>
              )}
            </Fragment>
          )}
        </DialogFooterBordered>
      </form>
    </Form>
  );
};

const debouncedTrackSearchCategory = debounceMixpanelTracking(({ value }) => {
  if (value) {
    mixpanel.trackSearchCategory({ partyCategory: true });
  }
});

// Right now, It is meant to be used only within dialog and react-hook-form
const PartyCategoryCombobox = forwardRef(function (
  { value, onChange },
  inputRef,
) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const [query, setQuery] = useState("");

  const debouncedQuery = useDebounce(query);
  const { data: partyCategories, isLoading } = usePartyCategories({
    search: debouncedQuery,
  });

  const { mutate: createPartyCategoryMutateFn, isPending } =
    useCreateOrUpdatePartyCategory(false, {
      onSuccess: (data) => {
        onChange({ idx: data.idx, name: data.name });
      },
      onError: (error) => {
        const message =
          error?.response?.data?.detail?.name?.[0] || t("somethingWentWrong");
        toast({ title: message, intent: "destructiveOutline" });
      },
    });

  return (
    <Combobox
      by="idx"
      immediate
      disabled={isPending}
      value={value}
      onChange={(newValue) => {
        const createNewEntry = newValue?.idx === null;

        if (query.length > 100) {
          toast({
            title: t("partyCategoryNameLimit"),
            intent: "destructiveOutline",
          });

          return;
        }

        if (createNewEntry) {
          createPartyCategoryMutateFn({ name: query });
        }

        onChange(
          newValue?.idx === value?.idx || createNewEntry ? null : newValue,
        );
      }}
    >
      <FormControl>
        <ComboboxInput
          ref={inputRef}
          maxLength="100"
          isCreating={isPending}
          intent="transparent"
          placeholder={`${t("searchPartyCategory")}...`}
          onChange={(event) => {
            const value = event.target.value;
            setQuery(value);
            debouncedTrackSearchCategory({ value });
          }}
          displayValue={(value) =>
            isPending ? `${t("creating")}...` : value?.name
          }
        />
      </FormControl>

      <ComboboxContent
        portal={false}
        sameAsInputWidth
        afterLeave={() => setQuery("")}
        className="max-h-[200px]"
      >
        {query.length > 0 && !partyCategories?.length ? (
          <ComboboxItem
            className="break-all"
            value={{ idx: null, name: query }}
          >
            <span className="mr-2">
              <PlusIcon />
            </span>
            <span className="flex items-center gap-x-0.5">
              {t("addNewCategoryToCategories", { category: query })}
            </span>
          </ComboboxItem>
        ) : isLoading ? (
          <ComboboxLoader />
        ) : (
          partyCategories?.map((partyCategory) => (
            <ComboboxItem
              className="break-all"
              key={partyCategory.idx}
              value={{ idx: partyCategory.idx, name: partyCategory.name }}
            >
              {partyCategory.name}
            </ComboboxItem>
          ))
        )}
      </ComboboxContent>
    </Combobox>
  );
});

PartyCategoryCombobox.displayName = "PartyCategoryComboBox";

export { partyTypes, AddEditPartyForm, PartyCategoryCombobox };
