import { Fragment, useEffect, useState } from "react";
import { OnboardingFlow } from "@/features/authentication/components/onboarding-flow";
import { NextSeo } from "next-seo";
import { RedirectLoader } from "@/components/redirect-loader";
import Cookies from "js-cookie";
import { APPLOCK_STATUS, BUSINESS_IDX, TOKEN_KEY } from "@/data/constants";

export default function LoginPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    Cookies.remove(BUSINESS_IDX);
    Cookies.remove(TOKEN_KEY);
    Cookies.remove(APPLOCK_STATUS);
    localStorage.removeItem("isMultiusersVideo");
    setIsMounted(true);
  }, []);

  return !isMounted ? (
    <RedirectLoader portal={false}>Getting things ready</RedirectLoader>
  ) : (
    <Fragment>
      <NextSeo title="Login" />
      <div className="2xl:grid place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto">
        <OnboardingFlow />
      </div>
    </Fragment>
  );
}
