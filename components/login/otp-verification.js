"use client";

import React, { useEffect, useState } from "react";
import { BodyLg, BodySm, HeadingXl } from "../ui/typography";
import { Otp } from "../settings/otp";
import { useOtpCount } from "@/hooks/use-otp-count";
import { Button, ButtonWithLoader } from "../ui/button";
import { DarkModeImage, LightAndClassicModeImage } from "../image-mode";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { useRouter } from "next-nprogress-bar";
import { sendOtpRequest } from "@/services/user";
import { authAxios } from "@/lib/axios";
import { RedirectLoader } from "../redirect-loader";
import Cookies from "js-cookie";
import { TOKEN_KEY } from "@/data/constants";
import { snakeToCamelCase, useAuth } from "@/context/auth";
import { useMutation } from "@tanstack/react-query";

let initialOtp = new Array(6).fill("");

export function OtpVerification({ phoneNumber, stepBack }) {
  const router = useRouter();
  const { toast } = useToast();
  const { setUser } = useAuth();
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [otp, setOtp] = useState(initialOtp);
  const otpValue = otp.join("");
  const [isSuccess, setIsSuccess] = useState(false);

  function onSubmit(event) {
    event.preventDefault();

    const message = !otpValue
      ? "Please enter otp code."
      : otpValue.length !== 6
      ? "Otp value should be equal to 6"
      : null;

    if (message) {
      toast({
        intent: "destructiveOutline",
        title: message,
      });
    }
  }

  useEffect(() => {
    // If we don't have enough otp, then return early
    if (otpValue.length !== 6) return;

    (async function () {
      try {
        setIsSubmitting(true);
        const { data } = await authAxios.post("/oauth/otp-login/", {
          otp: otpValue,
          phone_number: phoneNumber,
        });
        setUser(snakeToCamelCase(data));
        Cookies.set(TOKEN_KEY, data.token);
        router.push("/");
        setOtp(initialOtp);
        setIsSuccess(true);
        setIsSubmitting(false);
      } catch (error) {
        console.log({ error });
        setOtp(initialOtp);
        setIsSubmitting(false);
        toast({
          intent: "destructiveOutline",
          title:
            error?.response?.data?.otp?.[0] ||
            error?.message ||
            "Something Went Wrong",
        });
      }
    })();
  }, [otpValue, phoneNumber, router, setUser, toast]);

  return (
    <>
      {isSuccess && <RedirectLoader />}
      <div className="md:p-12 mx-auto  md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2  md:shadow-3 bg-background rounded-5 max-w-[550px] w-full">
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
        <form onSubmit={onSubmit}>
          <div className="space-y-2">
            <HeadingXl>OTP Verification</HeadingXl>
            <BodyLg as="p" className="font-normal text-default-secondary">
              We’ve sent you a 6-digit code at {phoneNumber}
            </BodyLg>
          </div>
          <div className="mt-8 max-w-[324px]">
            <div className="space-y-1">
              <h4 className="text-default font-medium text-14">Enter Code</h4>
              <Otp
                value={otp}
                onChange={setOtp}
                inputClassName="size-11"
                className="justify-start gap-3"
              />
            </div>
            <ResendOtpVerficationCode phoneNumber={phoneNumber} />
          </div>
          <div className="mt-16 flex items-center justify-between">
            <Button
              size="2"
              intent="ghost"
              onClick={stepBack}
              iconStart={ChevronRight}
            >
              Back
            </Button>
            <ButtonWithLoader
              size="2"
              type="submit"
              disabledAndLoading={isSubmitting}
            >
              Verify Code
            </ButtonWithLoader>
          </div>
        </form>
      </div>
    </>
  );
}

function ResendOtpVerficationCode({ phoneNumber }) {
  const { toast } = useToast();
  const [otpCount, resetOtpCount] = useOtpCount(30);

  const { mutate: resendOtpFn, isPending } = useMutation({
    mutationFn: sendOtpRequest,
    onSuccess(data) {
      resetOtpCount();
      toast({ title: data.detail || "Otp Sent Successfully!!" });
    },
    onError(error) {
      console.log({ error });
      toast({
        intent: "destructiveOutline",
        title: "Something Went Wrong!!",
      });
    },
  });

  function handleResend() {
    resendOtpFn({
      phone_number: phoneNumber,
    });
  }

  return (
    <div className="mt-3">
      {otpCount > 0 ? (
        <BodySm>Resend Code in {otpCount}s</BodySm>
      ) : (
        <ButtonWithLoader
          disabled={isPending}
          className="text-14 px-0 py-0"
          onClick={handleResend}
          intent="plain"
        >
          Resend Code
        </ButtonWithLoader>
      )}
    </div>
  );
}

function ChevronRight() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="16"
      height="16"
      fill="none"
      viewBox="0 0 16 16"
    >
      <mask
        id="mask0_5723_10206"
        style={{ maskType: "alpha" }}
        width="16"
        height="16"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H16V16H0z"></path>
      </mask>
      <g mask="url(#mask0_5723_10206)">
        <path
          fill="currentColor"
          d="M7.2 8l2.6 2.6a.632.632 0 01.183.467.632.632 0 01-.183.466.632.632 0 01-.467.184.632.632 0 01-.466-.184L5.8 8.467a.585.585 0 01-.142-.217.738.738 0 01-.041-.25c0-.089.014-.172.041-.25a.585.585 0 01.142-.217l3.067-3.066a.632.632 0 01.466-.184c.19 0 .345.062.467.184a.632.632 0 01.183.466.632.632 0 01-.183.467L7.2 8z"
        ></path>
      </g>
    </svg>
  );
}
