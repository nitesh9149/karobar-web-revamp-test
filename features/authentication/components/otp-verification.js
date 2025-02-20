import React, { useEffect, useState } from "react";
import { BodyLg, HeadingXl } from "@/components/ui/typography";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import Image from "next/image";
import { useToast } from "@/hooks/use-toast";
import { RedirectLoader } from "@/components/redirect-loader";
import { useRouter } from "next/router";
import { REGION } from "@/config/region";
import { NextSeo } from "next-seo";
import { Label } from "@/components/ui/label";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import Cookies from "js-cookie";
import { BUSINESS_IDX } from "@/data/constants";
import { ResendOtp } from "@/components/resend-otp";
import { useUserStore } from "@/stores/user";
import { useOtpLogin } from "../queries-mutations";
import { useEncryptData } from "@/features/user/queries-mutations";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const maxOtpLength = 6;

export function OtpVerification({ country, phoneNumber, stepBack }) {
  const router = useRouter();
  const { toast } = useToast();
  const { t } = useTranslation();
  const [otp, setOtp] = useState("");
  const encryptDataMutation = useEncryptData();
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);

  const {
    mutate: otpLoginFn,
    isSuccess,
    isPending,
  } = useOtpLogin({
    onSuccess: (data) => {
      mixpanel.identify(data.idx, {
        name: data.full_name,
        email: data.email,
        phoneNumber: data.phone_number,
      });

      encryptDataMutation.mutate(
        { unlocked: true },

        {
          onSuccess: () => {
            const invitationCode = router.query.invitationCode;

            if (invitationCode) {
              router.replace(`/invitation/${invitationCode}`);
            } else if (data?.businesses?.length) {
              if (data.businesses.length === 1) {
                Cookies.set(BUSINESS_IDX, data.businesses[0].business.idx);
                router.replace("/");
              } else {
                router.replace("/choose-account");
              }
            } else {
              router.replace("/account-setup");
            }

            updateUserInfo(data);
            setOtp("");
            toast({ title: data.detail || "Otp verified Successfully" });
          },
        },
      );
    },

    onError(error) {
      const errorObj = error?.response?.data?.detail;
      setOtp("");
      toast({
        intent: "destructiveOutline",
        title:
          typeof errorObj === "string"
            ? errorObj
            : errorObj.phone_number?.[0] ||
              errorObj?.otp?.[0] ||
              t("somethingWentWrong"),
      });
    },
  });

  function onSubmit(event) {
    event.preventDefault();
    const message = !otp
      ? t("pleaseEnterOtpCode")
      : otp.length !== maxOtpLength
        ? t("otpExactDigits")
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
    if (otp.length !== maxOtpLength) return;
    otpLoginFn({
      otp,
      phone_number: phoneNumber,
    });
  }, [otp, otpLoginFn, phoneNumber]);

  useEffect(() => {
    mixpanel.trackPageView("otpVerification");
  }, []);

  // const maskedPhoneNumber = `${country.dialCode} ${
  //   phoneNumber.slice(0, 2) +
  //   "*".repeat(phoneNumber.length - 4) +
  //   phoneNumber.slice(-2)
  // }`;

  const maskedPhoneNumber =
    phoneNumber.slice(0, 2) +
    "*".repeat(phoneNumber.length - 4) +
    phoneNumber.slice(-2);

  return (
    <>
      <NextSeo title="Otp Verification" />
      {isSuccess && <RedirectLoader />}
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
            <HeadingXl>{t("otpVerification")}</HeadingXl>
            <BodyLg as="p" className="font-normal text-default-secondary">
              {t("enterVerificationCode", {
                code: country.dialCode,
                phone: maskedPhoneNumber,
              })}
            </BodyLg>
          </div>
          <div className="mt-8 max-w-[324px]">
            <div className="space-y-1">
              <Label htmlFor="otp-verification">Enter Code</Label>
              <InputOTP
                id="otp-verification"
                autoFocus
                value={otp}
                onChange={setOtp}
                maxLength={maxOtpLength}
              >
                <InputOTPGroup>
                  {[...Array(maxOtpLength).keys()].map((idx) => (
                    <InputOTPSlot className="size-11" key={idx} index={idx} />
                  ))}
                </InputOTPGroup>
              </InputOTP>
            </div>
            <div className="mt-3">
              <ResendOtp country={country} phoneNumber={phoneNumber} />
            </div>
          </div>

          <div className="mt-16 flex items-center justify-between">
            <Button
              size="2"
              intent="ghost"
              onClick={stepBack}
              iconStart={ChevronRight}
            >
              {t("goBack")}
            </Button>

            <ButtonWithLoader
              size="2"
              type="submit"
              disabledAndLoading={isPending || encryptDataMutation.isPending}
            >
              {t("verifyOTP")}
            </ButtonWithLoader>
          </div>
        </form>
      </div>
    </>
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
