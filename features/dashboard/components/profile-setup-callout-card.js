import {
  PersonalCallOutCardCtaButton,
  SliderItem,
} from "./personal-call-out-card-slider";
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
import {
  Select,
  SelectContent,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Input } from "@/components/ui/input";
import { useState } from "react";
import {
  ButtonRadioGroup,
  ButtonRadioIndicator,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { businessTypes } from "@/data/business";
import { useToast } from "@/hooks/use-toast";
import { motion } from "framer-motion";

import React from "react";

function ProfileSetUpCalloutCard() {
  const [open, setOpen] = useState(false);

  const radius = 40;
  const progress = 75;
  const circumference = 2 * Math.PI * radius;
  const offset = circumference * ((100 - progress) / 100);

  return (
    <SliderItem className="gap-x-4">
      <div className="flex-shrink-0 self-start">
        <svg
          width="100"
          height="100"
          viewBox="0 0 100 100"
          transform="rotate(-90)"
        >
          <circle
            r={radius}
            cx="50"
            cy="50"
            fill="transparent"
            stroke="#E7F3F0"
            strokeWidth="12px"
          ></circle>
          <circle
            r={radius}
            cx="50"
            cy="50"
            fill="transparent"
            stroke="#3AB98D"
            strokeWidth="12px"
            strokeDasharray={circumference}
            strokeDashoffset={offset}
          ></circle>
        </svg>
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
            <MultiStepBusinessForm afterSubmit={() => setOpen(false)} />
          </DialogContentBase>
        </Dialog>
      </div>
    </SliderItem>
  );
}

function MultiStepBusinessForm({ afterSubmit }) {
  const { toast } = useToast();
  const [step, setStep] = useState(0);
  const form = useForm({
    defaultValues: {
      businessType: "",
      province: "",
      district: "",
      municipality: "",
      streetAddress: "",
    },
  });

  async function onSubmit(values) {
    try {
      afterSubmit();

      toast({
        title: "Business Info Updated Successfully",
      });
    } catch (error) {}
  }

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
                    render={({ field: { value, onChange } }) => (
                      <FormItem>
                        <FormLabel>Province</FormLabel>
                        <Select value={value} onValueChange={onChange}>
                          <FormControl>
                            <SelectTrigger
                              size="2"
                              intent="form"
                              className="w-full"
                            >
                              <SelectValue placeholder="Select Province" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent sameAsTriggerWidth></SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="district"
                    control={form.control}
                    render={({ field: { value, onChange } }) => (
                      <FormItem>
                        <FormLabel>District</FormLabel>
                        <Select value={value} onValueChange={onChange}>
                          <FormControl>
                            <SelectTrigger
                              size="2"
                              intent="form"
                              className="w-full"
                            >
                              <SelectValue placeholder="Select District" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent sameAsTriggerWidth></SelectContent>
                        </Select>
                        <FormMessage />
                      </FormItem>
                    )}
                  />

                  <FormField
                    name="municipality"
                    control={form.control}
                    render={({ field: { value, onChange } }) => (
                      <FormItem>
                        <FormLabel>Municipality</FormLabel>
                        <Select value={value} onValueChange={onChange}>
                          <FormControl>
                            <SelectTrigger
                              size="2"
                              intent="form"
                              className="w-full"
                            >
                              <SelectValue placeholder="Select Municipality" />
                            </SelectTrigger>
                          </FormControl>
                          <SelectContent sameAsTriggerWidth></SelectContent>
                        </Select>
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
                type="button"
                intent="primary"
                onClick={() => setStep(1)}
              >
                Next Step
              </Button>
            )}
            {step === 1 && (
              <ButtonWithLoader
                disabledAndLoading={form.formState.isSubmitting}
                type="submit"
                intent="primary"
                size="3"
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

export { ProfileSetUpCalloutCard };
