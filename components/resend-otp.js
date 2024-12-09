import { useOtpCount } from "@/hooks/use-otp-count";
import { useToast } from "@/hooks/use-toast";
import { useMutation } from "@tanstack/react-query";
import { BodySm } from "./ui/typography";
import { ButtonWithLoader } from "./ui/button";
import { Fragment } from "react";
import { useUserCountry } from "@/hooks/use-user-country";
import { sendOtpRequest } from "@/features/authentication/services";
import mixpanel from "@/lib/mixpanel";

function ResendOtp({ country, phoneNumber }) {
  const { toast } = useToast();
  const userCountry = useUserCountry();
  const [otpCount, resetOtpCount] = useOtpCount(30);

  const { mutate: resendOtpFn, isPending } = useMutation({
    mutationFn: sendOtpRequest,
    onSuccess(data) {
      resetOtpCount();
      toast({ title: data.detail || "Otp Sent Successfully!!" });
    },

    onError(error) {
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.detail ?? "Something Went Wrong!!",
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
    </Fragment>
  );
}

export { ResendOtp };
