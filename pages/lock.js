import { AlertIcon, PinLockedIcon } from "@/components/icons";
import {
  DarkModeImage,
  LightAndClassicModeImage,
} from "@/components/image-mode";
import { RedirectLoader } from "@/components/redirect-loader";
import { ButtonWithLoader } from "@/components/ui/button";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { BodyLg, BodySm } from "@/components/ui/typography";
import { REGION } from "@/config/region";
import { APPLOCK_STATUS } from "@/data/constants";
import { useToast } from "@/hooks/use-toast";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { useUnlockAppLock } from "@/query-mutations/user";
import { useMutation } from "@tanstack/react-query";
import axios from "axios";
import Cookies from "js-cookie";
import { NextSeo } from "next-seo";
import Image from "next/image";
import { useRouter } from "next/router";
import React, { Fragment, useEffect, useState } from "react";

const maxOtpLength = 4;

function useEncryptData(options) {
  return useMutation({
    mutationFn: async (data) => {
      const response = await axios.post(
        `${window.location.origin}/api/encrypt`,
        data
      );
      return response.data;
    },
    ...options,
  });
}

function LockScreenPage() {
  const router = useRouter();
  const { toast } = useToast();
  const [pin, setPin] = useState("");

  const encryptDataMutation = useEncryptData({
    onSuccess: (data) => {
      Cookies.set(APPLOCK_STATUS, data.encrypted);
      router.push("/");
    },
  });

  const {
    mutate: unlockAppLockFn,
    isPending,
    isSuccess,
  } = useUnlockAppLock({
    onSuccess: async (data) => {
      toast({ title: data.detail });
      encryptDataMutation.mutate({ unlocked: true });
    },

    onError: (error) => {
      toast({
        intent: "destructiveOutline",
        title: error.response.data.detail,
      });
      setPin("");
    },
  });

  function handleSubmit(event) {
    event.preventDefault();

    if (pin.length !== maxOtpLength) {
      toast({
        title: "Pin must be 4 digits",
        intent: "destructiveOutline",
      });
    }
  }

  useEffect(() => {
    if (pin.length === maxOtpLength) {
      unlockAppLockFn({ pin_code: pin });
    }
  }, [pin, unlockAppLockFn]);

  return (
    <Fragment>
      {isSuccess && <RedirectLoader />}
      <NextSeo title="App Lock" />
      <div className="p-4 bg-secondary h-full flex items-center justify-center scrollbar-thin overflow-y-auto">
        <div className="flex-grow max-w-md space-y-12">
          <div className="flex items-center justify-center">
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

          <form
            onSubmit={handleSubmit}
            className="rounded-5 shadow-2 border border-border bg-background px-6 py-14"
          >
            <div className="flex flex-col max-w-[256px] mx-auto items-center">
              <div className="flex flex-col items-center">
                <span className="aria-hidden">
                  <PinLockedIcon />
                </span>
                <div className="flex-col gap-y-3 flex items-center justify-center">
                  <BodyLg className="font-semibold">Dashboard Locked</BodyLg>
                  <BodySm>Enter your app lock pin</BodySm>
                </div>
              </div>

              <div className="my-8">
                <InputOTP
                  autoFocus
                  value={pin}
                  onChange={setPin}
                  maxLength={maxOtpLength}
                >
                  <InputOTPGroup>
                    {[...Array(maxOtpLength).keys()].map((idx) => (
                      <InputOTPSlot type="password" key={idx} index={idx} />
                    ))}
                  </InputOTPGroup>
                </InputOTP>

                {false && (
                  <div className="flex gap-2 items-center">
                    <span aria-hidden className="text-icon-error">
                      <AlertIcon />
                    </span>
                    <span className="text-error text-14">{errorMessage}</span>
                  </div>
                )}
              </div>

              <ButtonWithLoader
                type="submit"
                className="w-[80%]"
                disabled={pin.length !== maxOtpLength}
                disabledAndLoading={isPending}
              >
                Unlock
              </ButtonWithLoader>
            </div>
          </form>
        </div>
      </div>
    </Fragment>
  );
}

ProtectedLayoutWrapper(LockScreenPage);

export default LockScreenPage;
