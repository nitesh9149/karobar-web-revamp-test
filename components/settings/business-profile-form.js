import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { Input, PhoneNumberInput } from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React, { forwardRef, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CaretRight } from "../icons";
import { ButtonAsInput, ButtonLink, ButtonWithLoader } from "../ui/button";
import { BodyMd } from "../ui/typography";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { businessTypes } from "@/data/business";
import { useQuery } from "@tanstack/react-query";
import {
  getDistricts,
  getMunicipalities,
  getProvinces,
} from "@/services/country";
import { useUpdateBusinessInfo } from "@/query-mutations/business";
import { BusinessCategoryComboBox } from "../business-category-combobox";
import { Popover, PopoverContent, PopoverTrigger } from "../ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "../ui/command";
import { useUserCountry } from "@/hooks/use-user-country";
import { useToast } from "@/hooks/use-toast";
import { capitalize } from "@/utils";
import { ImageUpload } from "../image-upload";

const businessProfileSchema = z
  .object({
    businessLogo: z.any(),
    businessName: z.string().min(1, { message: "Business Name is required" }),
    businessEmail: z
      .string()
      .email("Please enter valid email address")
      .optional()
      .or(z.literal("")),
    businessType: z.string().optional(),
    businessContact: z.string().optional(),
    businessCategory: z.string().optional(),
    province: z.string().optional(),
    municipality: z.string().optional(),
    district: z.string().optional(),
    street: z.string().optional(),
    bankAccounts: z.string().optional(),
    registrationType: z.string().optional(),
    registrationNumber: z.coerce.number().optional(),
  })

  .superRefine((val, ctx) => {
    const addressFields = ["province", "district", "municipality"];
    if (addressFields.some((field) => val[field])) {
      addressFields.forEach((field) => {
        const value = val[field];

        if (!value) {
          ctx.addIssue({
            path: [field],
            code: z.ZodIssueCode.custom,
            message: `Please Select ${capitalize(field)}`,
          });
        }
      });
    }
  });

export const BusinessProfileForm = ({ businessDetail }) => {
  const { mutate: updateBusinessFn, isPending } = useUpdateBusinessInfo({
    onError: ({ response }) => {
      const backEndToFrontendMap = {
        phone_number: "businessContact",
      };

      const errorObject = response?.data?.detail;
      for (let key of Object.keys(errorObject)) {
        form.setError(
          backEndToFrontendMap[key],
          {
            type: "custom",
            message: errorObject[key][0],
          },
          { shouldFocus: true }
        );
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: {
      businessLogo: businessDetail?.photo || "",
      businessName: businessDetail.name || "",
      businessEmail: businessDetail.email || "",
      businessType: businessDetail.business_type || "",
      businessContact: businessDetail.phone_number || "",
      businessCategory: businessDetail.category || "",
      province: businessDetail.province || "",
      municipality: businessDetail.municipality || "",
      district: businessDetail.district || "",
      street: businessDetail.address || "",
      registrationNumber:
        businessDetail?.meta?.registration_detail?.number || "",
      registrationType:
        businessDetail?.meta?.registration_detail?.type || "vat",
    },
  });

  function onSubmit(values) {
    const {
      businessLogo,
      businessName,
      businessContact,
      businessEmail,
      businessCategory,
      businessType,
      province,
      district,
      registrationNumber,
      registrationType,
      street,
      municipality,
    } = values;

    const formData = new FormData();

    formData.append("name", businessName);
    businessContact && formData.append("phone_number", businessContact);
    businessEmail && formData.append("email", businessEmail);
    formData.append("category", businessCategory);
    formData.append("business_type", businessType);
    // In formData in order to pass null we need to use empty string
    // null -> "null"
    // "" -> null
    typeof businessLogo !== "string" &&
      formData.append("photo", businessLogo ?? "");
    formData.append("idx", businessDetail.idx);

    // location
    formData.append("province", province);
    formData.append("district", district);
    formData.append("municipality", municipality);
    formData.append("address", street);

    console.log({ registrationNumber, registrationType });

    formData.append(
      "meta",
      JSON.stringify({
        registration_detail: {
          number: registrationNumber ? String(registrationNumber) : "",
          type: registrationType,
        },
      })
    );

    updateBusinessFn(formData);
  }

  const [province, district, registrationType] = form.watch([
    "province",
    "district",
    "registrationType",
  ]);

  const totalAccounts = businessDetail.total_accounts;
  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="border border-soft px-6 bg-background rounded-4"
      >
        <SectionTitle title="Basic Information" />
        <div className="border-t border-soft -mx-6 p-6 space-y-6">
          <div className="grid grid-cols-1 lg:grid-cols-[1fr_110px] gap-8">
            <div className="lg:order-last">
              <FormField
                control={form.control}
                name="businessLogo"
                render={({ field: { value, onChange } }) => (
                  <FormItem>
                    <FormControl>
                      <ImageUpload
                        placeholder="Upload Logo"
                        placeholderSource="/img/logo-placeholder.png"
                        value={value}
                        onChange={onChange}
                        type="file"
                        accept="image/*"
                      />
                    </FormControl>
                  </FormItem>
                )}
              />
            </div>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name</FormLabel>
                    <FormControl>
                      <Input
                        maxLength="100"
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
                name="businessContact"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Contact Number</FormLabel>
                    <FormControl>
                      <PhoneNumberInput
                        placeholder="Enter your Business Contact Number"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
            </div>
          </div>
          <FormField
            control={form.control}
            name="businessEmail"
            render={({ field }) => (
              <FormItem>
                <FormLabel>Business Email</FormLabel>
                <FormControl>
                  <Input placeholder="Enter your Business Email" {...field} />
                </FormControl>
                <FormMessage />
              </FormItem>
            )}
          />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="businessCategory"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Business Category</FormLabel>
                  <BusinessCategoryComboBox {...field} />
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
                  <Select value={field.value} onValueChange={field.onChange}>
                    <FormControl>
                      <SelectTrigger intent="form" size="2">
                        <SelectValue placeholder="Select Category" />
                      </SelectTrigger>
                    </FormControl>
                    <SelectContent sameAsTriggerWidth>
                      {businessTypes?.map(({ label, value }) => (
                        <SelectItemWithItemText key={value} value={value}>
                          {label}
                        </SelectItemWithItemText>
                      ))}
                    </SelectContent>
                  </Select>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="border-t border-soft pt-2 pb-6 -mx-6 px-6">
          <SectionTitle title="Address Information" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="province"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>Province</FormLabel>
                  <ProvinceComboBox
                    {...field}
                    onChange={(idx) => {
                      field.onChange(idx);
                      form.setValue("district", "");
                      form.setValue("municipality", "");
                    }}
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
                  <DistrictComboBox
                    province={province}
                    {...field}
                    onChange={(idx) => {
                      field.onChange(idx);
                      form.setValue("municipality", "");
                    }}
                  />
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
                  <MunicipalityComboBox district={district} {...field} />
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
                    <Input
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
        <div className="border-t border-soft pt-2 pb-6 -mx-6 px-6">
          <SectionTitle title="Financial Information" />
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            <FormField
              control={form.control}
              name="registrationNumber"
              render={({ field }) => (
                <FormItem>
                  <FormLabel>PAN/VAT Number</FormLabel>
                  <div className="relative">
                    <FormControl>
                      <Input
                        type="number"
                        className="pr-24"
                        placeholder={`Please enter ${
                          registrationType === "vat" ? "VAT" : "PAN"
                        }`}
                        {...field}
                      />
                    </FormControl>

                    <FormField
                      control={form.control}
                      name="registrationType"
                      render={({ field }) => (
                        <Select
                          value={field.value}
                          onValueChange={field.onChange}
                        >
                          <SelectTrigger className="absolute inset-y-1 end-1 bg-surface flex items-center justify-start gap-1 px-3 py-2 border border-border hover:bg-secondary text-default text-14 rounded-3">
                            <SelectValue />
                          </SelectTrigger>
                          <SelectContent align="end">
                            {panTypes.map(({ label, value }) => (
                              <SelectItemWithItemText key={value} value={value}>
                                {label}
                              </SelectItemWithItemText>
                            ))}
                          </SelectContent>
                        </Select>
                      )}
                    />
                  </div>
                  <FormMessage />
                </FormItem>
              )}
            />

            <FormField
              control={form.control}
              name="bankAccounts"
              render={() => (
                <FormItem>
                  <FormLabel>Bank Account</FormLabel>
                  <FormControl>
                    <ButtonLink
                      intent="outline"
                      iconEnd={CaretRight}
                      href="/manage-account"
                      className="pl-3 justify-between text-primary"
                    >
                      {totalAccounts ? "Total" : ""} {totalAccounts || "Add"}{" "}
                      Bank Account
                      {totalAccounts > 1 ? "s" : ""}
                    </ButtonLink>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <div className="flex items-center justify-end -mx-6 px-6 py-4 border-t border-soft">
          <ButtonWithLoader disabledAndLoading={isPending} type="submit">
            Save Details
          </ButtonWithLoader>
        </div>
      </form>
    </Form>
  );
};

const SectionTitle = ({ title }) => {
  return (
    <div className="py-4">
      <BodyMd className="font-semibold">{title}</BodyMd>
    </div>
  );
};

// ComboBox
const ProvinceComboBox = forwardRef(function ({ value, onChange }, ref) {
  const country = useUserCountry();
  const [open, setOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["province", "list", country.code],
    staleTime: Infinity,
    queryFn: getProvinces({ country: country.code }),
  });

  const displayValue = data?.find(
    (province) => province.idx === value
  )?.english_name;

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput ref={ref} displayValue={displayValue}>
            {displayValue ?? "Select Province"}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder="Search Province" />
          <CommandEmpty>No province found.</CommandEmpty>
          <CommandList>
            {data?.map((province) => {
              const isSelected = province.idx === value;
              return (
                <CommandItem
                  key={province.idx}
                  // we are using english_name as a value over here, so options are filtered
                  // on the basis of english_name rather than on idx
                  value={province.english_name}
                  onSelect={() => {
                    onChange(isSelected ? "" : province.idx);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelected} />
                  {province.english_name}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

ProvinceComboBox.displayName = "ProvinceComboBox";

const DistrictComboBox = forwardRef(function (
  { province, value, onChange },
  ref
) {
  const { toast } = useToast();
  const country = useUserCountry();
  const [open, setOpen] = useState(false);

  const { data } = useQuery({
    queryKey: ["district", "list", province, country.code],
    staleTime: Infinity,
    queryFn: getDistricts({
      country: country.code,
      province,
    }),
    enabled: !!province,
  });

  const displayValue = data?.find(
    (district) => district.idx === value
  )?.english_name;

  return (
    <Popover
      open={open}
      onOpenChange={(open) => {
        if (province) {
          setOpen(open);
        } else {
          toast({
            title: "Please Select Province First",
            intent: "destructiveOutline",
          });
        }
      }}
    >
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput ref={ref} displayValue={displayValue}>
            {displayValue ?? "Select District"}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput onClick={() => {}} placeholder="Search District" />
          <CommandEmpty>No district found.</CommandEmpty>
          <CommandList>
            {data?.map((district) => {
              const isSelectedDistrict = value === district.idx;
              return (
                <CommandItem
                  key={district.idx}
                  value={district.english_name}
                  onSelect={() => {
                    onChange(isSelectedDistrict ? "" : district.idx);
                    setOpen(false);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelectedDistrict} />
                  {district.english_name}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

DistrictComboBox.displayName = "DistrictComboBox";

const MunicipalityComboBox = forwardRef(function (
  { district, value, onChange },
  ref
) {
  const { toast } = useToast();
  const [open, setOpen] = useState(false);
  const { data } = useQuery({
    queryKey: ["municipality", "list", district],
    staleTime: Infinity,
    queryFn: getMunicipalities({ district }),
    enabled: !!district,
  });

  const displayValue = data?.find(
    (municipality) => municipality.idx === value
  )?.english_name;

  return (
    <Popover
      open={open}
      onOpenChange={(open) => {
        if (district) {
          setOpen(open);
        } else {
          toast({
            title: "Please Select District First",
            intent: "destructiveOutline",
          });
        }
      }}
    >
      <PopoverTrigger asChild>
        <FormControl>
          <ButtonAsInput ref={ref} displayValue={displayValue}>
            {displayValue ?? "Select Municipality"}
          </ButtonAsInput>
        </FormControl>
      </PopoverTrigger>
      <PopoverContent
        portal={false}
        sameAsTriggerWidth
        className="border border-border p-0"
      >
        <Command>
          <CommandInput placeholder="Search District" />
          <CommandEmpty>No municipality found.</CommandEmpty>
          <CommandList>
            {data?.map((municipality) => {
              const isSelectedMunicipality = municipality.idx === value;
              return (
                <CommandItem
                  key={municipality.idx}
                  value={municipality.english_name}
                  onSelect={() => {
                    setOpen(false);
                    onChange(isSelectedMunicipality ? "" : municipality.idx);
                  }}
                >
                  <CommandItemIndicator isSelected={isSelectedMunicipality} />
                  {municipality.english_name}
                </CommandItem>
              );
            })}
          </CommandList>
        </Command>
      </PopoverContent>
    </Popover>
  );
});

MunicipalityComboBox.displayName = "MunicipalityComboBox";

const panTypes = [
  { label: "PAN", value: "pan" },
  { label: "VAT", value: "vat" },
];
