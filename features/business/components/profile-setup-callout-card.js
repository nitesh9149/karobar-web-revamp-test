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
import { useBusinessDetail, useUpdateBusinessInfo } from "../queries-mutations";
import { useBusinessStore } from "@/stores/business";

function BusinessProfileCompleteCicularProgressBar() {
  let progress = 0;

  // TODO: use zustand store or react context for accessing additional Information
  const { data: businessDetail } = useBusinessDetail();

  if (businessDetail) {
    const accessorKeys = [
      "business_type",
      "province",
      "district",
      "municipality",
      "address",
    ];

    let populatedFields = 0;
    const totalFields = accessorKeys.length;

    accessorKeys.forEach((accessorKey) => {
      if (businessDetail[accessorKey]) {
        populatedFields++;
      }
    });

    progress = (populatedFields / totalFields) * 100;
  }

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
  const [open, setOpen] = useState(false);

  return (
    <SliderItem className="gap-x-4">
      <div className="flex-shrink-0 self-start">
        <BusinessProfileCompleteCicularProgressBar />
      </div>

      <div className="space-y-3">
        <div className="space-y-1.5">
          <HeadingMd>Complete your Profile</HeadingMd>
          <BodyMd className="text-default-secondary">
            You can use more app features after completing your business
            profile.
          </BodyMd>
        </div>
        <Dialog open={open} onOpenChange={setOpen}>
          <DialogTrigger asChild>
            <PersonalCallOutCardCtaButton>
              Complete Profile
            </PersonalCallOutCardCtaButton>
          </DialogTrigger>
          <DialogContentBase className="px-12 pt-8 pb-0">
            <MultiStepBusinessForm afterSuccess={() => setOpen(false)} />
          </DialogContentBase>
        </Dialog>
      </div>
    </SliderItem>
  );
}

const schema = z.object({
  businessType: z.string(),
  province: z.string().min(1, { message: "Province is required" }),
  district: z.string().min(1, { message: "District is required" }),
  municipality: z.string().min(1, { message: "Municipality is required" }),
  streetAddress: z
    .string()
    .trim()
    .min(1, { message: "Street address is required" }),
});

function MultiStepBusinessForm({ afterSuccess }) {
  const [step, setStep] = useState(0);
  const business = useBusinessStore((state) => state.business);

  const businessIdx = business.business.idx;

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
    onError(error) {
      console.log({ error });
    },
  });

  async function onSubmit(values) {
    const formData = new FormData();

    formData.append("idx", businessIdx);
    formData.append("business_type", values.businessType);
    formData.append("province", values.province);
    formData.append("district", values.district);
    formData.append("municipality", values.municipality);
    formData.append("address", values.streetAddress);

    updateBusinessMutation.mutate(formData);
  }

  console.log("errors", form.formState.errors);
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
                  <HeadingXl>What’s your Business Type?</HeadingXl>
                  <BodyMd>
                    Choose the type that best describes your business.
                  </BodyMd>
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
                          {label}
                        </ButtonRadioItem>
                      ))}
                    </ButtonRadioGroup>
                  )}
                />
              </div>
            ) : step === 1 ? (
              <div>
                <div className="space-y-2">
                  <HeadingXl>Where is your Business Located?</HeadingXl>
                  <BodyMd>Enter your business address below.</BodyMd>
                </div>
                <div className="pt-6 space-y-6">
                  <FormField
                    name="province"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Province</FormLabel>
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
                        <FormLabel>District</FormLabel>
                        <DistrictComboBox
                          province={province}
                          triggerIntent="transparent"
                          {...field}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="municipality"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Municipality</FormLabel>
                        <MunicipalityComboBox
                          district={district}
                          triggerIntent="transparent"
                          {...field}
                        />
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="streetAddress"
                    control={form.control}
                    render={({ field }) => (
                      <FormItem>
                        <FormLabel>Street Address</FormLabel>
                        <FormControl>
                          <Input
                            intent="transparent"
                            placeholder="Enter street address"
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
                Next Step
              </Button>
            )}
            {step === 1 && (
              <ButtonWithLoader
                size="3"
                type="submit"
                disabledAndLoading={updateBusinessMutation.isPending}
              >
                Complete Profile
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
