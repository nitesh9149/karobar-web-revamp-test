import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
  FormSeparator,
} from "@/components/ui/form";
import {
  ImageUpload,
  InputwithIcons,
  InputwithDropdown,
} from "@/components/ui/input";
import { zodResolver } from "@hookform/resolvers/zod";
import React from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CaretRight } from "../icons";
import { AuthorizedSignature } from "./my-account/authorized-signature";
import { Button, ButtonWithLoader } from "../ui/button";
import { BodyMd } from "../ui/typography";
import { useBusiness } from "@/context/business";
import { BusinessCategorySelect } from "../login/business-category-select";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { businessTypes } from "@/data/business";
import { useMutation, useQuery } from "@tanstack/react-query";
import { useSelectedCountry } from "@/context/country";
import {
  getDistricts,
  getMunicipalities,
  getProvinces,
} from "@/services/country";
import { updateBusinessInfo } from "@/services/business";

const panTypes = [
  { label: "Pan", value: "pan" },
  { label: "Vat", value: "vat" },
];

const businessProfileSchema = z.object({
  businessLogo: z.any(),
  businessName: z
    .string({ required_error: "Business Name is required" })
    .min(3, { message: "Business Name must be at least 3 characters" }),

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
  registrationNumber: z.object({
    number: z.coerce.number(),
    type: z.string(),
  }),
  authorizedSignature: z.any().optional(),
});

function useUpdateBusinessInfo() {
  return useMutation({
    mutationFn: updateBusinessInfo,
    onSuccess(data) {
      console.log({ data });
    },
    onError(error) {
      console.log({ error });
    },
  });
}

export const BusinessProfileForm = () => {
  const {
    business: { business },
  } = useBusiness();

  const { mutate: updateBusinessFn, isPending } = useUpdateBusinessInfo();

  console.log({ business });

  const form = useForm({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: {
      businessLogo: "",
      businessName: business.name || "",
      businessEmail: "",
      businessType: "",
      businessContact: "",
      businessCategory: "",
      province: "",
      municipality: "",
      district: "",
      street: "",
      registrationNumber: {
        number: "",
        type: "vat",
      },
      panType: "",
      bankAccounts: "",
      authorizedSignature: "",
    },
  });

  function onSubmit(values) {
    const {
      businessLogo,
      businessName,
      businessEmail,
      businessCategory,
      businessType,
      authorizedSignature,
    } = values;

    const formData = new FormData();
    formData.append("name", businessName);
    businessEmail && formData.append("email", businessEmail);
    formData.append("category", businessCategory);
    formData.append("business_type", businessType);
    typeof businessLogo !== "string" && formData.append("photo", businessLogo);
    typeof authorizedSignature !== "string" &&
      formData.append("signature", authorizedSignature);
    formData.append("idx", business.idx);

    updateBusinessFn(formData);
  }

  const [province, district] = form.watch(["province", "district"]);

  return (
    <Form {...form}>
      <form
        onSubmit={form.handleSubmit(onSubmit)}
        className="border border-soft px-6 bg-background max-w-[620px] rounded-4"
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
            </div>
            <div className="space-y-6">
              <FormField
                control={form.control}
                name="businessName"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>Business Name</FormLabel>
                    <FormControl>
                      <InputwithIcons
                        aria-required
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
                      <InputwithIcons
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
                  <InputwithIcons
                    placeholder="Enter your Business Email"
                    {...field}
                  />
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
                  <BusinessCategorySelect
                    value={field.value}
                    onChange={field.onChange}
                  />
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
                  <ProvinceSelect
                    value={field.value}
                    onChange={field.onChange}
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
                  <DistrictSelect
                    province={province}
                    value={field.value}
                    onChange={field.onChange}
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
                  <MunicipalitySelect
                    district={district}
                    value={field.value}
                    onChange={field.onChange}
                  />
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
              render={({ field: { value, onChange, ...rest } }) => (
                <FormItem>
                  <FormLabel>Pan/Vat Number</FormLabel>
                  <FormControl>
                    <InputwithDropdown
                      value={value.number}
                      onChange={(e) =>
                        onChange({ ...value, number: e.target.value })
                      }
                      selectValue={value.type}
                      onSelectChange={(data) =>
                        onChange({ number: "", type: data })
                      }
                      options={panTypes}
                      className="pr-20"
                      {...rest}
                      placeholder={
                        value.type === "vat"
                          ? "Please enter VAT"
                          : "Please enter PAN Number"
                      }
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
                    <Button
                      className="justify-between text-primary"
                      iconEnd={CaretRight}
                      intent="outline"
                    >
                      Add Bank Account
                    </Button>
                  </FormControl>
                  <FormMessage />
                </FormItem>
              )}
            />
          </div>
        </div>
        <FormSeparator />
        <div className="border-t border-soft pt-2 -mx-6 px-6 pb-6">
          <SectionTitle title="Authorized Signature" />
          <div className="w-full">
            <FormField
              control={form.control}
              name="authorizedSignature"
              render={({ field: { value, onChange } }) => (
                <FormItem>
                  <FormControl>
                    <AuthorizedSignature
                      placeholder="Upload Logo"
                      value={value}
                      onChange={(file) => {
                        if (!file) return;
                        onChange(file);
                      }}
                      onRemove={() => {
                        onChange("");
                      }}
                      type="file"
                      accept="image/*"
                    />
                  </FormControl>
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

const ProvinceSelect = React.forwardRef(({ value, onChange }, ref) => {
  const { country } = useSelectedCountry();

  const { data } = useQuery({
    queryKey: ["province", "list", country.code],
    staleTime: Infinity,
    queryFn: getProvinces({ country: country.code }),
  });

  return (
    <Select value={value} onValueChange={onChange}>
      <FormControl>
        <SelectTrigger ref={ref} intent="form" size="2">
          <SelectValue placeholder="Select Province" />
        </SelectTrigger>
      </FormControl>
      <SelectContent sameAsTriggerWidth>
        {data?.map(({ idx, english_name }) => (
          <SelectItemWithItemText key={idx} value={idx}>
            {english_name}
          </SelectItemWithItemText>
        ))}
      </SelectContent>
    </Select>
  );
});

ProvinceSelect.displayName = "ProvinceSelect";

const DistrictSelect = React.forwardRef(
  ({ province, value, onChange }, ref) => {
    const { country } = useSelectedCountry();

    const { data } = useQuery({
      queryKey: ["district", "list", province, country.code],
      staleTime: Infinity,
      queryFn: getDistricts({
        country: country.code,
        province,
      }),
      enabled: !!province,
    });

    return (
      <Select disabled={!province} value={value} onValueChange={onChange}>
        <FormControl>
          <SelectTrigger ref={ref} intent="form" size="2">
            <SelectValue placeholder="Select District" />
          </SelectTrigger>
        </FormControl>
        <SelectContent sameAsTriggerWidth>
          {data?.map(({ idx, english_name }) => (
            <SelectItemWithItemText key={idx} value={idx}>
              {english_name}
            </SelectItemWithItemText>
          ))}
        </SelectContent>
      </Select>
    );
  }
);

DistrictSelect.displayName = "DistrictSelect";

const MunicipalitySelect = React.forwardRef(
  ({ district, value, onChange }, ref) => {
    const { data } = useQuery({
      queryKey: ["municipality", "list", district],
      staleTime: Infinity,
      queryFn: getMunicipalities({ district }),
      enabled: !!district,
    });

    return (
      <Select disabled={!district} value={value} onValueChange={onChange}>
        <FormControl>
          <SelectTrigger ref={ref} intent="form" size="2">
            <SelectValue placeholder="Select Municipality" />
          </SelectTrigger>
        </FormControl>
        <SelectContent sameAsTriggerWidth>
          {data?.map(({ idx, english_name }) => (
            <SelectItemWithItemText key={idx} value={idx}>
              {english_name}
            </SelectItemWithItemText>
          ))}
        </SelectContent>
      </Select>
    );
  }
);

MunicipalitySelect.displayName = "MunicipalitySelect";

const SectionTitle = ({ title }) => {
  return (
    <div className="py-4">
      <BodyMd weight="600">{title}</BodyMd>
    </div>
  );
};

const provinces = [];
