import React from "react";
import { OtpVerification } from "@/components/login/otp-verification";

export const metadata = {
  title: "Otp Verification",
};

export default function OtpVerificationPage() {
  return (
    <div className="bg-secondary h-full flex items-center justify-center">
      <OtpVerification />
    </div>
  );
}
