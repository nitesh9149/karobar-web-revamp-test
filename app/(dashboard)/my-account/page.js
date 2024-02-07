import { MyAccountForm } from "@/components/settings/my-account-form";
import { OtpContainer } from "@/components/settings/otp-container";
import { SocialAccconts } from "@/components/settings/social-accconts";
import { HeadingLg } from "@/components/ui/typography";
import React from "react";

const MyAccountPage = () => {
  return (
    <div className="w-full px-8">
      <header className="py-6">
        <HeadingLg>My Account</HeadingLg>
      </header>
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-7">
        <MyAccountForm />
        <SocialAccconts />
      </div>
    </div>
  );
};

export default MyAccountPage;
