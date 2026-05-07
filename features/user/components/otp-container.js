import { useEffect, useState } from "react";
import { Button, ButtonWithLoader } from "@/components/ui/button";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { useToast } from "@/hooks/use-toast";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useMutation } from "@tanstack/react-query";
import { ResendOtp } from "@/components/resend-otp";
import { capitalize } from "@/utils";
import { useUserStore } from "@/stores/user";
import { otpLogin } from "@/features/authentication/services";
import { useTranslation } from "@/lib/next-i18next";

const maxOtpLength = 6;

export const OtpContainer = ({ afterSuccess, phoneNumber }) => {
  const { toast } = useToast();
  const [otp, setOtp] = useState("");
  const { t } = useTranslation();
  const updateUserInfo = useUserStore((state) => state.updateUserInfo);

  const { mutate: otpLoginFn, isPending } = useMutation({
    mutationFn: otpLogin,
    onSuccess(data) {
      updateUserInfo({ phoneNumber });
      toast({ title: t("phoneNumberAddedSuccessfully") });

      afterSuccess();
      setOtp("");
    },
    onError(error) {
      const errorMessageObj = error?.response?.data;
      setOtp("");
      toast({
        intent: "destructiveOutline",
        title:
          errorMessageObj?.detail?.otp?.[0] ??
          capitalize(errorMessageObj?.detail?.phone_number?.[0]) ??
          t("somethingWentWrong"),
      });
    },
  });

  useEffect(() => {
    if (otp.length !== 6) return;
    otpLoginFn({ otp, phone_number: phoneNumber });
  }, [otp, otpLoginFn, phoneNumber]);

  return (
    <>
      <div className="space-y-6 pt-6">
        <div className="flex flex-col gap-3 items-start justify-center">
          <InputOTP
            autoFocus
            value={otp}
            onChange={setOtp}
            maxLength={maxOtpLength}
          >
            <InputOTPGroup>
              {[...Array(maxOtpLength).keys()].map((idx) => (
                <InputOTPSlot key={idx} index={idx} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <ResendOtp phoneNumber={phoneNumber} />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button intent="outline">{t("cancel")}</Button>
          </DialogClose>
          <ButtonWithLoader disabledAndLoading={isPending}>
            {t("verifyOTP")}
          </ButtonWithLoader>
        </DialogFooter>
      </div>
    </>
  );
};
