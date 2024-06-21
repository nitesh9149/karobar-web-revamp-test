import { useSelectedCountry } from "@/context/country";
import { useOtpCount } from "@/hooks/use-otp-count";
import { useToast } from "@/hooks/use-toast";
import { sendOtpRequest } from "@/services/auth";
import { useMutation } from "@tanstack/react-query";
import { BodySm } from "./ui/typography";
import { ButtonWithLoader } from "./ui/button";
import { Fragment } from "react";

function ResendOtp({ phoneNumber }) {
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
