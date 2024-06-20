import React, { useEffect, useState } from "react";
import { BodyLg, BodySm, HeadingXl } from "../ui/typography";
import { useOtpCount } from "@/hooks/use-otp-count";
import { Button, ButtonWithLoader } from "../ui/button";
import { DarkModeImage, LightAndClassicModeImage } from "../image-mode";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { RedirectLoaderForChooseAccount } from "../redirect-loader";
import { useAuth } from "@/context/auth";
import { useMutation } from "@tanstack/react-query";
import { useRouter } from "next/router";
import { otpLogin, sendOtpRequest } from "@/services/auth";
import { REGION } from "@/config/region";
import { useSelectedCountry } from "@/context/country";
import { NextSeo } from "next-seo";
import { Label } from "../ui/label";
import { InputOTP, InputOTPGroup, InputOTPSlot } from "../ui/input-otp";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";

const maxOtpLength = 6;

export function OtpVerification({ phoneNumber, stepBack }) {
  const router = useRouter();
  const { toast } = useToast();
  const { setUserInfo } = useAuth();
  const [otp, setOtp] = useState("");
  const [showRedirectLoader, setShowRedirectLoader] = useState(false);
  const { country } = useSelectedCountry();

  const {
    mutate: otpLoginFn,
    isSuccess,
    isPending,
  } = useMutation({
    mutationFn: otpLogin,
    onSuccess: (data) => {
      if (data?.businesses?.length) {
        if (Cookies.get(BUSINESS_IDX)) {
          router.push("/");
        } else {
          router.push("/choose-account");
        }
        setShowRedirectLoader(true);
      } else {
        router.push("/account-setup");
        toast({ title: data.detail || "Otp verified Successfully" });
      }
      setUserInfo(data);
      setOtp("");
    },

    onError(error) {
      console.log({
        error,
        message:
          error?.response?.data?.detail?.phone_number?.[0] ||
          error?.response?.data?.detail?.otp?.[0] ||
          error?.message ||
          "Something Went Wrong",
      });
      setOtp("");

      toast({
        intent: "destructiveOutline",
        title:
          error?.response?.data?.detail?.phone_number?.[0] ||
          error?.response?.data?.detail?.otp?.[0] ||
          error?.message ||
          "Something Went Wrong",
      });
    },
  });

  function onSubmit(event) {
    event.preventDefault();
    const message = !otpValue
      ? "Please enter otp code."
      : otp.length !== 6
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
    if (otp.length !== 6) return;
    otpLoginFn({
      otp,
      phone_number: phoneNumber,
    });
  }, [otp, otpLoginFn, phoneNumber]);

  return (
    <>
      <NextSeo title="Otp Verification" />

      {isSuccess && showRedirectLoader && <RedirectLoaderForChooseAccount />}

      <div className="md:p-12 mx-auto  md:absolute md:top-1/2 md:left-1/2 md:-translate-x-1/2 md:-translate-y-1/2  md:shadow-3 bg-background rounded-5 max-w-[550px] w-full">
        <div className="mb-16">
          <LightAndClassicModeImage>
            <Image
              alt="Logo for karobar"
              width={132}
              height={24}
              src={REGION.logo.light}
            />
          </LightAndClassicModeImage>
          <DarkModeImage>
            <Image
              alt="Logo for karobar"
              width={132}
              height={24}
              src={REGION.logo.dark}
            />
          </DarkModeImage>
        </div>

        <form onSubmit={onSubmit}>
          <div className="space-y-2">
            <HeadingXl>OTP Verification</HeadingXl>
            <BodyLg as="p" className="font-normal text-default-secondary">
              We’ve sent you a 6-digit code at{" "}
              {`${country.dialCode} ${
                phoneNumber.slice(0, 2) +
                "*".repeat(phoneNumber.length - 4) +
                phoneNumber.slice(-2)
              }`}
            </BodyLg>
          </div>
          <div className="mt-8 max-w-[324px]">
            <div className="space-y-1">
              <Label htmlFor="otp-verification">Enter Code</Label>
              <InputOTP
                autoFocus
                id="otp-verification"
                maxLength={maxOtpLength}
                value={otp}
                onChange={setOtp}
              >
                <InputOTPGroup>
                  {[...Array(maxOtpLength).keys()].map((idx) => (
                    <InputOTPSlot className="size-11" key={idx} index={idx} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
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
              disabledAndLoading={isPending}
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
  const { country } = useSelectedCountry();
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
      country: country.code,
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
