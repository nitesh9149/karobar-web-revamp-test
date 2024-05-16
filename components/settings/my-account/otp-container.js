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

export const OtpContainer = ({ toggleOtpDialog, phoneNumber }) => {
  const { toast } = useToast();
  const { user, setUserInfo } = useAuth();
  const [otp, setOtp] = useState("");

  const { mutate: otpLoginFn, isPending } = useMutation({
    mutationFn: otpLogin,
    onSuccess(data) {
      setUserInfo({
        ...user,
        phoneNumber: phoneNumber,
      });
      toast({
        title: data?.detail,
      });

      toggleOtpDialog();
      setOtp("");
    },
    onError(error) {
      setOtp("");
      console.log({ error });
      toast({
        intent: "destructiveOutline",
        title: error?.response?.data?.otp?.[0] ?? "Something went wrong",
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
          <InputOTP value={otp} setValue={setOtp} maxLength={maxOtpLength}>
            <InputOTPGroup>
              {[...Array(maxOtpLength).keys()].map((idx) => (
                <InputOTPSlot key={idx} index={idx} />
              ))}
            </InputOTPGroup>
          </InputOTP>
          <ResendOtpCounter counterTime={30} />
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
          className="py-0"
          onClick={resetCount}
        >
          Resend Code
        </Button>
      )}
    </>
  );
};
