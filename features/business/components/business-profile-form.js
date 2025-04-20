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
import React, { Fragment } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CaretRight } from "@/components/icons";
import { ButtonLink, ButtonWithLoader } from "@/components/ui/button";
import { BodyMd } from "@/components/ui/typography";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { businessTypes } from "@/data/business";
import { BusinessCategoryComboBox } from "@/components/business-category-combobox";
import { capitalize } from "@/utils";
import { ImageUpload } from "@/components/image-upload";
import { useUpdateBusinessInfo } from "@/features/business/queries-mutations";
import { DistrictComboBox } from "./district-combobox";
import { MunicipalityComboBox } from "./municipality-combobox";
import { ProvinceComboBox } from "./province-combobox";
import { useBusinessStore } from "@/stores/business";
import { usePaymentAccounts } from "@/features/payment-accounts/queries-mutations";
import { Label } from "@/components/ui/label";
import { Skeleton } from "@/components/ui/skeleton";
import { useStaffPermissionCheck } from "@/hooks/use-staff-permission-check";
import { DangerZoneSection } from "../danger-zone-section";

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
    registrationNumber: z.string().optional(),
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

const BusinessProfileForm = () => {
  const business = useBusinessStore((state) => state.business);

  const { mutate: updateBusinessFn, isPending } = useUpdateBusinessInfo({
    onError: ({ response }) => {
      const backEndToFrontendMap = {
        phone_number: "businessContact",
        email: "businessEmail",
        address: "street",
      };

      const errorObject = response?.data?.detail;
      for (let key of Object.keys(errorObject)) {
        form.setError(
          backEndToFrontendMap[key],
          {
            type: "custom",
            message: errorObject[key][0],
          },
          { shouldFocus: true },
        );
      }
    },
  });

  const form = useForm({
    resolver: zodResolver(businessProfileSchema),
    defaultValues: {
      businessLogo: business.photo || "",
      businessName: business.name || "",
      businessEmail: business.email || "",
      businessType: business.businessType || "",
      businessContact: business.phoneNumber || "",
      businessCategory: business.category || "",
      province: business.province || "",
      municipality: business.municipality || "",
      district: business.district || "",
      street: business.address || "",
      registrationNumber: business?.meta?.registrationDetail?.number || "",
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
      street,
      municipality,
    } = values;

    const formData = new FormData();

    formData.append("name", businessName);
    formData.append("phone_number", businessContact);
    formData.append("email", businessEmail);
    formData.append("category", businessCategory);
    formData.append("business_type", businessType);
    // In formData in order to pass null we need to use empty string
    // null -> "null",  "" -> null
    typeof businessLogo !== "string" &&
      formData.append("photo", businessLogo ?? "");
    formData.append("idx", business.idx);

    formData.append("province", province);
    formData.append("district", district);
    formData.append("municipality", municipality);
    formData.append("address", street);

    formData.append(
      "meta",
      JSON.stringify({
        registration_detail: {
          number: registrationNumber ? String(registrationNumber) : "",
          type: "",
        },
      }),
    );

    updateBusinessFn(formData);
  }

  const [province, district] = form.watch(["province", "district"]);
  const isPermissionEditBusiness = useStaffPermissionCheck("edit_business");

  return (
    <Fragment>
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
                    <FormLabel>Registration Number</FormLabel>
                    <FormControl>
                      <Input
                        placeholder="Enter registration number"
                        {...field}
                      />
                    </FormControl>
                    <FormMessage />
                  </FormItem>
                )}
              />
              <TotalPaymentAccounts />
            </div>
          </div>
          {isPermissionEditBusiness && (
            <div className="flex items-center justify-end -mx-6 px-6 py-4 border-t border-soft">
              <ButtonWithLoader disabledAndLoading={isPending} type="submit">
                Save Details
              </ButtonWithLoader>
            </div>
          )}
        </form>
      </Form>
      {/* <DangerZoneSection /> */}
    </Fragment>
  );
};

function TotalPaymentAccounts() {
  const { data: paymentAccountsCount, isLoading } = usePaymentAccounts({
    select: (data) => data.length,
  });

  // There will always be a cash payment account, So we need to exclude that
  const totalAccounts = paymentAccountsCount - 1;
  const isPermissionViewAccount = useStaffPermissionCheck("view_account");
  if (!isPermissionViewAccount) return null;

  return (
    <div className="flex flex-col gap-1">
      <Label>Bank Account</Label>
      {isLoading ? (
        <Skeleton className="h-full rounded-4" />
      ) : (
        <ButtonLink
          intent="outline"
          iconEnd={CaretRight}
          href="/manage-account"
          className="pl-3 justify-between text-primary"
        >
          {totalAccounts ? "Total" : ""} {totalAccounts || "Add"} Bank Account
          {totalAccounts > 1 ? "s" : ""}
        </ButtonLink>
      )}
    </div>
  );
}

const SectionTitle = ({ title }) => {
  return (
    <div className="py-4">
      <BodyMd className="font-semibold">{title}</BodyMd>
    </div>
  );
};

export { BusinessProfileForm };
