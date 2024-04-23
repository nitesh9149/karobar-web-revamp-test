import { useState } from "react";
import { ShowFallbackUntilUserStateIsPopulated } from "@/components/fallback-until-user-loads";
import { AccountSetup } from "@/components/login/account-setup";
import { SelectProfileType } from "@/components/login/select-profile-type";

export default function AccountSetupPage() {
  const [step, setStep] = useState(0);
  const [profileType, setProfileType] = useState(null);

  return (
    <ShowFallbackUntilUserStateIsPopulated>
      <div className="relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ">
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
