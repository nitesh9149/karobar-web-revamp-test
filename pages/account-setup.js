import { useState } from "react";
import { ShowFallbackUntilUserStateIsPopulated } from "@/components/fallback-until-user-loads";
import { AccountSetup } from "@/components/login/account-setup";
import { SelectProfileType } from "@/components/login/select-profile-type";
import { cn } from "@/utils";
import { profileTypes } from "@/components/profile-type-radio-group";
import { NextSeo } from "next-seo";

export default function AccountSetupPage() {
  const [step, setStep] = useState(0);
  const [profileType, setProfileType] = useState(profileTypes[0].type);

  return (
    <ShowFallbackUntilUserStateIsPopulated>
      <NextSeo title="Account Setup" />
      <div
        className={cn(
          "2xl:flex items-center justify-center relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ",
          profileType === profileTypes[1].type && step === 1 && "md:flex"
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
    </ShowFallbackUntilUserStateIsPopulated>
  );
}
