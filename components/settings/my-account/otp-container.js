"use client";
import { useEffect, useState } from "react";
import { Button } from "../../ui/button";
import { BodyMd } from "../../ui/typography";
import { DialogClose, DialogFooter } from "@/components/ui/dialog";
import { Otp } from "../otp";
import { useOtpCount } from "@/hooks/use-otp-count";
import { useToast } from "@/hooks/use-toast";
import { useSession } from "next-auth/react";
import { authFetch } from "@/lib/fetch";

let otpInitialValue = new Array(6).fill("");

export const OtpContainer = ({ toggleOtpDialog, phoneNumber }) => {
  const { toast } = useToast();
  const [loading, setLoading] = useState(false);
  const { data: session, update } = useSession();
  const [otp, setOtp] = useState(otpInitialValue);
  const otpValue = otp.join("");

  useEffect(() => {
    if (otpValue.length !== 6) return;
    (async function () {
      setLoading(true);
      try {
        const data = await authFetch("/oauth/otp-login/", {
          data: {
            phone_number: phoneNumber,
            otp: otpValue,
          },
        });

        await update({
          ...session,
          user: { ...session.user, phoneNumber: phoneNumber },
        });

        toast({
          title: data?.detail,
        });

        setLoading(false);
        toggleOtpDialog();
        setOtp(otpInitialValue);
      } catch (error) {
        setLoading(false);
        console.log({ error });
        setOtp(otpInitialValue);
        toast({
          intent: "destructiveOutline",
          title: error?.otp?.[0] ?? "Something went wrong",
        });
      }
    })();
  }, [otpValue, phoneNumber, session, toast, toggleOtpDialog, update]);

  return (
    <>
      <div className="space-y-6 pt-6">
        <div className="flex flex-col gap-3 items-start justify-center">
          <Otp value={otp} onChange={setOtp} />
          <ResendOtpCounter counterTime={30} />
        </div>
        <DialogFooter>
          <DialogClose asChild>
            <Button intent="outline">Cancel</Button>
          </DialogClose>
          <Button disabledAndLoading={loading}>Verify OTP</Button>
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
