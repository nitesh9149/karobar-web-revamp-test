"use client";
import { useEffect, useState } from "react";
import { Button } from "../../ui/button";
import { BodyMd } from "../../ui/typography";
import { Otp } from "../otp";

export const OtpContainer = ({ toggleOtpDialog }) => {
  const [otp, setOtp] = useState("");
  const onOtpChange = (value) => {
    setOtp(value);
  };
  return (
    <div className="space-y-6">
      <BodyMd weight="400">An OTP code has been sent to +977 9803237322</BodyMd>
      <div className="flex flex-col gap-3 items-start justify-center">
        <Otp length={6} onChange={onOtpChange} />
        <ResendOtpCounter counterTime={30} />
      </div>
      <div className="flex justify-end gap-3 items-center">
        <Button intent="outline" onClick={toggleOtpDialog}>
          Cancel
        </Button>
        <Button>Verify OTP</Button>
      </div>
    </div>
  );
};

const ResendOtpCounter = ({ counterTime = 30 }) => {
  const [count, setCount] = useState(counterTime);

  useEffect(() => {
    //clear timerid if prev < 0 todo
    const timerId = setInterval(() => {
      setCount((prev) => (prev > 0 ? prev - 1 : prev));
    }, 1000);
    return () => {
      clearInterval(timerId);
    };
  }, []);

  const resetCount = () => {
    setCount(30);
  };

  return (
    <>
      {count > 0 ? (
        <BodyMd weight="400" className="text-default-secondary">
          Resend Code in {count}s
        </BodyMd>
      ) : (
        <BodyMd
          weight="500"
          className="cursor-pointer text-primary"
          onClick={resetCount}
        >
          Resend Code
        </BodyMd>
      )}
    </>
  );
};
