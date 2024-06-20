import { useEffect, useState } from "react";
import { Button, ButtonWithLoader } from "../../ui/button";
import { BodyMd } from "../../ui/typography";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { useOtpCount } from "@/hooks/use-otp-count";
import { useToast } from "@/hooks/use-toast";
import { useAuth } from "@/context/auth";
import {
  InputOTP,
  InputOTPGroup,
  InputOTPSlot,
} from "@/components/ui/input-otp";
import { useMutation } from "@tanstack/react-query";
import { otpLogin } from "@/services/auth";

const maxOtpLength = 6;

export const OtpContainer = ({ afterSuccess, phoneNumber }) => {
  const { toast } = useToast();
  const [otp, setOtp] = useState("");
  const { user, setUserInfo } = useAuth();

  const { mutate: otpLoginFn, isPending } = useMutation({
    mutationFn: otpLogin,
    onSuccess(data) {
      console.log({ data });
      setUserInfo({
        ...user,
        phoneNumber,
      });

      toast({
        title: "Phone Number Added Successfully",
      });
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
          errorMessageObj?.detail?.phone_number?.[0] ??
          "Something went wrong",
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
          <InputOTP value={otp} onChange={setOtp} maxLength={maxOtpLength}>
            <InputOTPGroup>
              {[...Array(maxOtpLength).keys()].map((idx) => (
                <InputOTPSlot key={idx} index={idx} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <ResendOtpCounter />
        </div>

        <DialogFooter>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <ButtonWithLoader disabledAndLoading={isPending}>
            Verify OTP
          </ButtonWithLoader>
        </DialogFooter>
      </div>
    </>
  );
};

const ResendOtpCounter = ({ counterTime = 30 }) => {
  const [count, resetCount] = useOtpCount(counterTime);
  return (
    <>
      {count > 0 ? (
        <BodyMd weight="400" className="text-default-secondary">
          Resend Code in {count}s
        </BodyMd>
      ) : (
        <Button
          aria-description="A New OTP Will Be Sent To Your Phone Number"
          intent="plain"
          className="p-0"
          onClick={resetCount}
        >
          Resend Code
        </Button>
      )}
    </>
  );
};
