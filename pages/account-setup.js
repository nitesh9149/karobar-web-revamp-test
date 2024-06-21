import { Fragment, useState } from "react";
import { AccountSetup } from "@/components/login/account-setup";
import { SelectProfileType } from "@/components/login/select-profile-type";
import { cn } from "@/utils";
import { PROFILE_TYPES } from "@/components/profile-type-radio-group";
import { NextSeo } from "next-seo";
import { ProtectedLayoutWrapper } from "@/layouts/protected";

function AccountSetupPage() {
  const [step, setStep] = useState(0);
  const [profileType, setProfileType] = useState(PROFILE_TYPES.BUSINESS);

  return (
    <Fragment>
      <NextSeo title="Account Setup" />
      <div
        className={cn(
          "2xl:flex items-center justify-center relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ",
          profileType === PROFILE_TYPES.PERSONAL && step === 1 && "md:flex"
        )}
      >
        {step === 0 ? (
          <SelectProfileType
            afterSubmit={() => setStep(1)}
            profileType={profileType}
            setProfileType={setProfileType}
          />
        ) : step === 1 ? (
          <AccountSetup stepBack={() => setStep(0)} profileType={profileType} />
        ) : null}
      </div>
    </Fragment>
  );
}

ProtectedLayoutWrapper(AccountSetupPage);
export default AccountSetupPage;
