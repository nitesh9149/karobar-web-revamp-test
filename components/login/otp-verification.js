"use client";

import React from "react";
import { BodyLg, BodySm, HeadingXl } from "../ui/typography";
import { Controller, useForm } from "react-hook-form";
import { Otp } from "../settings/otp";
import { useOtpCount } from "@/hooks/use-otp-count";
import { Button } from "../ui/button";
import { DarkModeImage, LightAndClassicModeImage } from "../image-mode";
import Image from "next/image";

export function OtpVerification() {
  const form = useForm({ defaultValues: { otpValue: "" } });
  function onSubmit(values) {}

  return (
    <div className="shadow-3 bg-background p-12 rounded-5 max-w-[550px] w-full">
      <div className="mb-16">
        <LightAndClassicModeImage>
          <Image
            alt="Logo for karobar"
            width={132}
            height={24}
            src="/img/karobar-dark.png"
          />
        </LightAndClassicModeImage>
        <DarkModeImage>
          <Image
            alt="Logo for karobar"
            width={132}
            height={24}
            src={"/img/karobar-light.png"}
          />
        </DarkModeImage>
      </div>
      <form onSubmit={form.handleSubmit(onSubmit)}>
        <div className="space-y-2">
          <HeadingXl>OTP Verification</HeadingXl>
          <BodyLg as="p" className="font-normal text-default-secondary">
            We’ve sent you a 6-digit code at +977 98********78
          </BodyLg>
        </div>
        <div className="mt-8 max-w-[324px]">
          <div className="space-y-1">
            <h4 className="text-default font-medium text-14">Enter Code</h4>
            <Controller
              name="otpValue"
              control={form.control}
              render={({ field: { onChange } }) => (
                <Otp
                  length={6}
                  onChange={onChange}
                  inputClassName="size-11"
                  className="justify-start gap-x-3"
                />
              )}
            />
          </div>
          <ResendOtpVerficationCode />
        </div>
        <div className="mt-16 flex items-center justify-end">
          <Button type="submit" size="2">
            Verify Code
          </Button>
        </div>
      </form>
    </div>
  );
}

function ResendOtpVerficationCode() {
  const [otpCount, resetOtpCount] = useOtpCount(30);
  return (
    <div className="mt-3">
      {otpCount > 0 ? (
        <BodySm>Resend Code in {otpCount}s</BodySm>
      ) : (
        <Button className="text-14" onClick={resetOtpCount} intent="plain">
          Resend Code
        </Button>
      )}
    </div>
  );
}
