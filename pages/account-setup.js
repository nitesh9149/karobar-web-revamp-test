import { Fragment, useState } from "react";
import { AccountSetup } from "@/features/authentication/components/account-setup";
import { SelectProfileType } from "@/features/authentication/components/select-profile-type";
import { cn } from "@/utils";
import { NextSeo } from "next-seo";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { PROFILE_TYPES } from "@/data/constants";
import { useTranslation } from "next-i18next";
import { region } from "@/config/region";

function AccountSetupPage() {
  const { t } = useTranslation();
  const [step, setStep] = useState(region.enableMultiBusiness ? 0 : 1);
  const [profileType, setProfileType] = useState(PROFILE_TYPES.BUSINESS);

  return (
    <Fragment>
      <NextSeo title={t("accountSetup")} />
      <div
        className={cn(
          "2xl:grid place-items-center bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto ",
          profileType === PROFILE_TYPES.PERSONAL && step === 1 && "md:grid",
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
