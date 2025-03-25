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
import React, { Fragment, useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { CaretRight, ChevronDown, FilledTrashIcon } from "@/components/icons";
import { Button, ButtonLink, ButtonWithLoader } from "@/components/ui/button";
import { BodyMd, BodySm, HeadingSm } from "@/components/ui/typography";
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
import {
  AlertDialog,
  AlertDialogCancel,
  AlertDialogContentBasic,
  AlertDialogFooter,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useShallow } from "zustand/react/shallow";
import { useHandleStaffLeave } from "@/features/staffs/queries-mutations";
import Link from "next/link";
import { useTranslation } from "next-i18next";
import { useUserCountry } from "@/hooks/use-user-country";
import { region } from "@/config/region";

function useBusinessProfileSchema() {
  const { t } = useTranslation();
  return z
    .object({
      businessLogo: z.any(),
      businessName: z.string().min(1, { message: t("businessNameIsRequired") }),
      businessEmail: z
        .string()
        .email(t("pleaseEnterEmailAddress"))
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
              message: t(`pleaseSelect${capitalize(field)}`),
            });
          }
        });
      }
    });
}

const BusinessProfileForm = () => {
  const { t } = useTranslation();
  const country = useUserCountry();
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

  const businessProfileSchema = useBusinessProfileSchema();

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
          <SectionTitle title={t("basicInformation")} />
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
                          type="file"
                          value={value}
                          accept="image/*"
                          onChange={onChange}
                          placeholder={t("uploadLogo")}
                          placeholderSource="/img/logo-placeholder.png"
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
                      <FormLabel>{t("businessName")}</FormLabel>
                      <FormControl>
                        <Input
                          maxLength="100"
                          placeholder={t("enterYourBusinessName")}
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
                      <FormLabel>{t("businessContactNumber")}</FormLabel>
                      <FormControl>
                        <PhoneNumberInput
                          placeholder={t("enterYourBusinessContactNumber")}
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
                  <FormLabel>{t("businessEmail")}</FormLabel>
                  <FormControl>
                    <Input
                      placeholder={t("enterYourBusinessEmail")}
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
                    <FormLabel>{t("businessCategory")}</FormLabel>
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
                    <FormLabel>{t("businessType")}</FormLabel>
                    <Select value={field.value} onValueChange={field.onChange}>
                      <FormControl>
                        <SelectTrigger intent="form" size="2">
                          <SelectValue placeholder={t("selectCategory")} />
                        </SelectTrigger>
                      </FormControl>
                      <SelectContent sameAsTriggerWidth>
                        {businessTypes.map(({ label, value }) => (
                          <SelectItemWithItemText key={value} value={value}>
                            {t(label)}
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

          {region.enableBusinessLocation && (
            <div className="border-t border-soft pt-2 pb-6 -mx-6 px-6">
              <SectionTitle title={t("addressInformation")} />
              <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
                <FormField
                  control={form.control}
                  name="province"
                  render={({ field }) => (
                    <FormItem>
                      <FormLabel>{t(country.provinceTerm)}</FormLabel>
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
                      <FormLabel>{t(country.districtTerm)}</FormLabel>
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
                      <FormLabel>{t(country.municipalityTerm)}</FormLabel>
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
                      <FormLabel>{t("streetAddress")}</FormLabel>
                      <FormControl>
                        <Input placeholder={t("enterStreetName")} {...field} />
                      </FormControl>
                      <FormMessage />
                    </FormItem>
                  )}
                />
              </div>
            </div>
          )}

          <div className="border-t border-soft pt-2 pb-6 -mx-6 px-6">
            <SectionTitle title={t("financialInformation")} />
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
              <FormField
                control={form.control}
                name="registrationNumber"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel>{t("registrationNumber")}</FormLabel>
                    <FormControl>
                      <Input
                        placeholder={t("enterRegistrationNumber")}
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
                {t("saveDetails")}
              </ButtonWithLoader>
            </div>
          )}
        </form>
      </Form>
      <DangerZoneSection />
    </Fragment>
  );
};

function DangerZoneSection() {
  const { t } = useTranslation();
  const [expanded, setExpanded] = useState(false);
  const role = useBusinessStore((state) => state.role);

  function toggleExpanded() {
    setExpanded(!expanded);
  }

  // for now, hide dangerzone section for business admin
  if (role === "Admin") {
    return null;
  }

  return (
    <section className="mt-8 border border-soft bg-background rounded-4">
      <button
        onClick={toggleExpanded}
        className="p-4 w-full flex items-center justify-between"
      >
        {t("dangerZone")}
        <ChevronDown className={expanded ? "" : "-rotate-90"} />
      </button>

      {expanded && (
        <div className="border-t border-soft">
          {role === "Admin" ? (
            <Link
              href="/settings/business-profile/delete"
              className="w-full text-left p-4 flex items-center gap-x-3"
            >
              <div className="flex flex-shrink-0 text-icon-error items-center justify-center size-12 rounded-3 bg-surface-error">
                <svg
                  xmlns="http://www.w3.org/2000/svg"
                  width="16"
                  height="18"
                  fill="none"
                  viewBox="0 0 16 18"
                  className="text-icon-error"
                >
                  <path
                    fill="currentColor"
                    d="M3 18q-.824 0-1.412-.587A1.93 1.93 0 0 1 1 16V3a.97.97 0 0 1-.712-.288A.97.97 0 0 1 0 2q0-.424.288-.712A.97.97 0 0 1 1 1h4q0-.424.287-.712A.97.97 0 0 1 6 0h4q.424 0 .713.288Q11 .575 11 1h4q.424 0 .713.288Q16 1.575 16 2q0 .424-.287.712A.97.97 0 0 1 15 3v13q0 .824-.588 1.413A1.93 1.93 0 0 1 13 18zm2-4h2V5H5zm4 0h2V5H9z"
                  ></path>
                </svg>
              </div>

              <div className="flex flex-col gap-y-1">
                <HeadingSm>{t("deleteBusinessProfile")}</HeadingSm>
                <BodySm>{t("deleteBusinessProfilePermanently")}</BodySm>
              </div>
            </Link>
          ) : (
            <LeaveBusinessAlertDialog />
          )}
        </div>
      )}
    </section>
  );
}

function LeaveBusinessAlertDialog() {
  const { t } = useTranslation();
  const { role, name } = useBusinessStore(
    useShallow((state) => ({
      role: state.role,
      name: state.business.name,
    })),
  );

  const { mutate, isSuccess, isPending } = useHandleStaffLeave();

  return (
    <AlertDialog>
      <AlertDialogTrigger asChild>
        <button className="w-full text-left p-4 flex items-center gap-x-3">
          <div className="flex flex-shrink-0 items-center justify-center size-12 rounded-3 bg-surface-error">
            <svg
              xmlns="http://www.w3.org/2000/svg"
              width="24"
              height="24"
              fill="none"
              viewBox="0 0 24 24"
              className="text-icon-error"
            >
              <path
                fill="currentColor"
                d="M16.588 16.189h1.555q.13 0 .218-.088a.3.3 0 0 0 .088-.219q0-.13-.088-.218a.3.3 0 0 0-.218-.088h-1.555l.544-.545a.29.29 0 0 0 .085-.213.29.29 0 0 0-.299-.298.29.29 0 0 0-.212.084l-1.02 1.02a.354.354 0 0 0 0 .517l1.02 1.02a.28.28 0 0 0 .213.082.3.3 0 0 0 .213-.087.3.3 0 0 0 .085-.214.29.29 0 0 0-.085-.212zm.33 3.576a3.8 3.8 0 0 1-1.515-.306 3.9 3.9 0 0 1-1.232-.83 3.9 3.9 0 0 1-.83-1.232 3.8 3.8 0 0 1-.306-1.514q0-.806.305-1.514.306-.71.83-1.233t1.232-.83A3.8 3.8 0 0 1 16.916 12q.806 0 1.514.306.71.306 1.233.83.525.524.83 1.232.306.708.306 1.514 0 .805-.305 1.514-.306.708-.83 1.233t-1.233.83a3.8 3.8 0 0 1-1.513.306"
              ></path>
              <path
                fill="currentColor"
                fillRule="evenodd"
                d="M17.992 10.646v.773a5.21 5.21 0 0 0-1.593.115v-.171a.5.5 0 0 1-.13.04H16.2q-.537 0-.945-.18a2.7 2.7 0 0 1-.807-.577 2.6 2.6 0 0 1-.816.558q-.457.199-.976.199a2.54 2.54 0 0 1-1.831-.757 2.4 2.4 0 0 1-.787.558q-.447.199-.965.199-.578 0-1.046-.2a2.6 2.6 0 0 1-.826-.557q-.418.419-.826.587-.407.17-.926.17h-.09a.2.2 0 0 1-.109-.04v5.614h7.162q.06.838.381 1.593H5.25q-.657 0-1.125-.468a1.53 1.53 0 0 1-.468-1.125v-6.33A2.74 2.74 0 0 1 2.95 9.57q-.248-.657-.01-1.433l.837-2.708a1.76 1.76 0 0 1 .567-.856q.408-.339.946-.339h11.07q.537 0 .935.329.399.329.578.866l.836 2.708q.24.775-.01 1.413t-.707 1.095m-5.415-.836q.537 0 .816-.368.279-.369.219-.827l-.438-2.787h-1.553v2.947q0 .417.279.726a.88.88 0 0 0 .677.309m-3.584 0a.98.98 0 0 0 .747-.309q.288-.308.288-.726V5.828H8.475l-.438 2.787a1.01 1.01 0 0 0 .21.837.92.92 0 0 0 .746.358m-3.544 0a.88.88 0 0 0 .627-.259q.27-.258.329-.657l.438-3.066H5.29l-.797 2.668q-.12.397.13.856.249.458.826.458m10.751 0q.578 0 .836-.458.26-.457.12-.856l-.836-2.668h-1.513l.438 3.066q.06.399.328.657.27.26.627.259"
                clipRule="evenodd"
              ></path>
            </svg>
          </div>
          <div className="flex flex-col gap-y-1">
            <HeadingSm>{t("leaveThisBusiness")}</HeadingSm>
            <BodySm>{t("noLongerAccessThisBusiness")}</BodySm>
          </div>
        </button>
      </AlertDialogTrigger>
      <AlertDialogContentBasic
        title={`${t("leaveBusiness")}?`}
        description={t("leaveBusinessConfirm", { name, role })}
      >
        <AlertDialogFooter>
          <AlertDialogCancel asChild>
            <Button size="2" intent="outline">
              {t("noKeep")}
            </Button>
          </AlertDialogCancel>

          <ButtonWithLoader
            size="2"
            intent="danger"
            disabled={isSuccess}
            onClick={() => mutate()}
            disabledAndLoading={isPending}
          >
            {t("yesLeave")}
          </ButtonWithLoader>
        </AlertDialogFooter>
      </AlertDialogContentBasic>
    </AlertDialog>
  );
}

function TotalPaymentAccounts() {
  const { t } = useTranslation();
  const { data: paymentAccountsCount, isLoading } = usePaymentAccounts({
    select: (data) => data.length,
  });

  // There will always be a cash payment account, So we need to exclude that
  const totalAccounts = paymentAccountsCount - 1;
  const isPermissionViewAccount = useStaffPermissionCheck("view_account");
  if (!isPermissionViewAccount) return null;

  return (
    <div className="flex flex-col gap-1">
      <Label>{t("bankAccount")}</Label>
      {isLoading ? (
        <Skeleton className="h-full rounded-4" />
      ) : (
        <ButtonLink
          intent="outline"
          iconEnd={CaretRight}
          href="/manage-account"
          className="pl-3 justify-between text-primary"
        >
          {t(totalAccounts ? "totalBankAccount" : "addFill", {
            count: totalAccounts,
            text: t("bankAccount"),
          })}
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
