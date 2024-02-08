import { MyAccountForm } from "@/components/settings/my-account/my-account-form";
import { SocialAccounts } from "@/components/settings/my-account/social-accconts";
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
        <SocialAccounts />
      </div>
    </div>
  );
};

export default MyAccountPage;
