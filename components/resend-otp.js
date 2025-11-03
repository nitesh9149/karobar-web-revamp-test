import { useOtpCount } from "@/hooks/use-otp-count";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { BodySm } from "./ui/typography";
import { ButtonWithLoader } from "./ui/button";
import { Fragment } from "react";
import { useUserCountry } from "@/hooks/use-user-country";
import { sendOtpRequest } from "@/features/authentication/services";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

function ResendOtp({ country, phoneNumber }) {
  const { toast } = useToast();
  const { t } = useTranslation();
  const userCountry = useUserCountry();
  const [otpCount, resetOtpCount] = useOtpCount(30);

  const { mutate: resendOtpFn, isPending } = useMutation({
    mutationFn: sendOtpRequest,
    onSuccess(data) {
      resetOtpCount();
      toast({ title: data.detail || t("otpSentSuccessfully") });
    },

    onError(error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? t("somethingWentWrong"),
      });
    },
  });

  function handleResend() {
    mixpanel.trackResendOtp();
    resendOtpFn({
      // The country passed as a props will get higher priority against
      // the country configured in user
      country: (country ?? userCountry).code,
      phone_number: phoneNumber,
    });
  }

  return (
    <Fragment>
      {otpCount > 0 ? (
        <BodySm>{t("resendCode", { time: otpCount })}</BodySm>
      ) : (
        <ButtonWithLoader
          disabled={isPending}
          className="text-14 px-0 py-0"
          onClick={handleResend}
          intent="plain"
        >
          {t("resendOtpCode")}
        </ButtonWithLoader>
      )}
    </Fragment>
  );
}

export { ResendOtp };
