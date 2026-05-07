import React from "react";
import {
  PersonalCallOutCardCtaButton,
  SliderItem,
} from "../../dashboard/components/personal-call-out-card-slider";
import { BodyMd, HeadingMd, HeadingXl } from "@/components/ui/typography";
import {
  Dialog,
  DialogContentBase,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from "@/components/ui/form";
import { useForm } from "react-hook-form";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import {
  ButtonRadioGroup,
  ButtonRadioIndicator,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { businessTypes } from "@/data/business";
import { motion } from "framer-motion";
import { ProvinceComboBox } from "./province-combobox";
import { DistrictComboBox } from "./district-combobox";
import { MunicipalityComboBox } from "./municipality-combobox";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { useUpdateBusinessInfo } from "../queries-mutations";
import { useBusinessStore } from "@/stores/business";
import mixpanel from "@/lib/mixpanel";
import { useUserCountry } from "@/hooks/use-user-country";
import { useTranslation } from "@/lib/next-i18next";

function BusinessProfileCompleteCicularProgressBar() {
  let progress = 0;
  const business = useBusinessStore((state) => state.business);

  const accessorKeys = [
    "businessType",
    "province",
    "district",
    "municipality",
    "address",
  ];

  let populatedFields = 0.5;
  const totalFields = accessorKeys.length;

  accessorKeys.forEach((accessorKey) => {
    if (business[accessorKey]) {
      populatedFields++;
    }
  });

  progress = (populatedFields / totalFields) * 100;

  const radius = 40;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * ((100 - progress) / 100);
  const strokeWidth = "6px";

  return (
    <svg width="100" height="100" viewBox="0 0 100 100" transform="rotate(-90)">
      <circle
        r={radius}
        cx="50"
        cy="50"
        fill="transparent"
        stroke="var(--primary-9)"
        strokeOpacity={0.1}
        strokeWidth={strokeWidth}
      ></circle>
      <circle
        r={radius}
        cx="50"
        cy="50"
        fill="transparent"
        stroke="var(--primary-9)"
        strokeWidth={strokeWidth}
        strokeDasharray={circumference}
        strokeDashoffset={offset}
      ></circle>

      <text
        x="32"
        y="152"
        fill="var(--primary-9)"
        className="text-16 font-medium"
        transform="rotate(90 98 98)"
      >
        {progress}%
      </text>
    </svg>
  );
}

function BusinessProfileSetUpCalloutCard() {
  const { t } = useTranslation();
  const [open, setOpen] = useState(false);

  return (
    <SliderItem className="gap-x-4">
      <div className="flex-shrink-0 self-start">
        <BusinessProfileCompleteCicularProgressBar />
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <HeadingMd>{t("completeYourProfile")}</HeadingMd>
          <BodyMd className="text-default-secondary">
            {t("moreFeatureAfterProfileComplete")}
          </BodyMd>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <PersonalCallOutCardCtaButton
              onClick={() => mixpanel.trackCompleteProfile()}
            >
              {t("completeProfile")}
            </PersonalCallOutCardCtaButton>
          </DialogTrigger>
          <DialogContentBase className="px-12 pt-8 pb-0 overflow-hidden">
            <MultiStepBusinessForm afterSuccess={() => setOpen(false)} />
          </DialogContentBase>
        </Dialog>
      </div>
    </SliderItem>
  );
}

function useBusinessSchema({ isBangladesh } = {}) {
  const { t } = useTranslation();
  const country = useUserCountry();

  return z.object({
    businessType: z.string(),
    province: z.string().min(1, {
      message: t("isRequiredFill", {
        term: t(country.provinceTerm),
      }),
    }),
    district: z.string().min(1, {
      message: t("isRequiredFill", {
        term: t(country.districtTerm),
      }),
    }),
    municipality: isBangladesh
      ? z.string().optional()
      : z.string().min(1, {
          message: t("isRequiredFill", {
            term: t(country.municipalityTerm),
          }),
        }),

    streetAddress: z
      .string()
      .trim()
      .min(1, { message: t("streetAddressIsRequired") }),
  });
}

function MultiStepBusinessForm({ afterSuccess }) {
  const { t } = useTranslation();
  const country = useUserCountry();
  const [step, setStep] = useState(0);
  const businessIdx = useBusinessStore((state) => state.business.idx);

  const isBangladesh = country?.name === "Bangladesh";

  const schema = useBusinessSchema({ isBangladesh });

  const form = useForm({
    resolver: zodResolver(schema),
    defaultValues: {
      businessType: "",
      province: "",
      district: "",
      municipality: "",
      streetAddress: "",
    },
  });

  const updateBusinessMutation = useUpdateBusinessInfo({
    onSuccess: afterSuccess,
  });

  async function onSubmit(values) {
    const formData = new FormData();

    formData.append("idx", businessIdx);
    formData.append("business_type", values.businessType);
    formData.append("province", values.province);
    formData.append("district", values.district);
    if (!isBangladesh) {
      formData.append("municipality", values.municipality);
    }
    formData.append("address", values.streetAddress);

    updateBusinessMutation.mutate(formData);
  }

  const businessType = form.watch("businessType");
  const [province, district] = form.watch(["province", "district"]);

  return (
    <div>
      <div className="grid grid-cols-2 items-center gap-2">
        <StepProgressBar currentStep={step} step={0} />
        <StepProgressBar currentStep={step} step={1} />
      </div>

      <Form {...form}>
        <form className="pt-12" onSubmit={form.handleSubmit(onSubmit)}>
          <div className="pb-8">
            {step === 0 ? (
              <div>
                <div className="space-y-2">
                  <HeadingXl>{`${t("whatsYourBusinessType")}?`}</HeadingXl>
                  <BodyMd>{`${t("chooseTypeThatDescribeYourBusiness")}.`}</BodyMd>
                </div>
                <FormField
                  name="businessType"
                  control={form.control}
                  render={({ field: { value, onChange } }) => (
                    <ButtonRadioGroup
                      className="pt-8 grid grid-cols-2 gap-4"
                      aria-label="Business Type"
                      value={value}
                      onValueChange={onChange}
                    >
                      {businessTypes.map(({ label, value }) => (
                        <ButtonRadioItem
                          intent="outline"
                          className="justify-start gap-x-3"
                          key={value}
                          value={value}
                        >
                          <span className="size-4 rounded-full border border-hover">
                            <ButtonRadioIndicator />
                          </span>
                          {t(label)}
                        </ButtonRadioItem>
                      ))}
                    </ButtonRadioGroup>
                  )}
                />
              </div>
            ) : step === 1 ? (
              <div>
                <div className="space-y-2">
                  <HeadingXl>{t("whereIsBusinessLocated")}?</HeadingXl>
                  <BodyMd>{t("enterYourBusinessAddressBelow")}.</BodyMd>
                </div>
                <div className="pt-6 space-y-6">
                  <FormField
                    name="province"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t(country.provinceTerm)}</FormLabel>
                        <ProvinceComboBox
                          triggerIntent="transparent"
                          {...field}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="district"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t(country.districtTerm)}</FormLabel>
                        <DistrictComboBox
                          province={province}
                          triggerIntent="transparent"
                          {...field}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  {!isBangladesh && (
                    <FormField
                      name="municipality"
                      control={form.control}
                      render={({ field }) => (
                        <FormItem>
                          <FormLabel>{t(country.municipalityTerm)}</FormLabel>
                          <MunicipalityComboBox
                            district={district}
                            triggerIntent="transparent"
                            {...field}
                          />
                          <FormMessage />
                        </FormItem>
                      )}
                    />
                  )}

                  <FormField
                    name="streetAddress"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>{t("streetAddress")}</FormLabel>
                        <FormControl>
                          <Input
                            intent="transparent"
                            placeholder="enterStreetAddress"
                            {...field}
                          />
                        </FormControl>
                        <FormMessage />
                      </FormItem>
                    )}
                  />
                </div>
              </div>
            ) : null}
          </div>
          <DialogFooter className="-mx-12 px-12 bg-tertiary py-4 justify-center">
            {step === 0 && (
              <Button
                size="3"
                disabled={!businessType}
                onClick={() => setStep(1)}
              >
                {t("nextStep")}
              </Button>
            )}
            {step === 1 && (
              <ButtonWithLoader
                size="3"
                type="submit"
                disabledAndLoading={updateBusinessMutation.isPending}
              >
                {t("completeProfile")}
              </ButtonWithLoader>
            )}
          </DialogFooter>
        </form>
      </Form>
    </div>
  );
}

function StepProgressBar({ currentStep, step }) {
  const progress = step < currentStep ? 100 : 0;
  return (
    <div className="overflow-hidden rounded-4 bg-surface h-2.5 relative">
      <motion.div
        animate={{ width: `${progress}%` }}
        className="absolute inset-y-0 left-0 bg-fill-primary"
      />
    </div>
  );
}

export { BusinessProfileSetUpCalloutCard };
