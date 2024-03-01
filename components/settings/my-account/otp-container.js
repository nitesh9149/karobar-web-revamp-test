"use client";
import { useEffect, useState } from "react";
import { Button } from "../../ui/button";
import { BodyMd } from "../../ui/typography";
import {
  DialogClose,
  DialogDescription,
  DialogFooter,
} from "@/components/ui/dialog";
import { Otp } from "../otp";

const otpValue = "123456";

export const OtpContainer = ({ toggleOtpDialog }) => {
  const [otp, setOtp] = useState("");
  const onOtpChange = (value) => {
    setOtp(value);
  };
  return (
    <div className="space-y-6">
      <DialogDescription className="text-default">
        An OTP code has been sent to +977 9803237322
      </DialogDescription>
      <div className="flex flex-col gap-3 items-start justify-center">
        <Otp length={6} onChange={onOtpChange} />
        <ResendOtpCounter counterTime={30} />
      </div>
      <DialogFooter>
        <DialogClose>
          <Button intent="outline">Cancel</Button>
        </DialogClose>
        <Button>Verify OTP</Button>
      </DialogFooter>
    </div>
  );
};

const ResendOtpCounter = ({ counterTime = 30 }) => {
  const [count, setCount] = useState(counterTime);

  useEffect(() => {
    if (count > 0) {
      const timerId = setInterval(() => {
        setCount((prev) => prev - 1);
      }, 1000);
      return () => {
        clearInterval(timerId);
      };
    }
  }, [count]);

  const resetCount = () => {
    setCount(counterTime);
  };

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
