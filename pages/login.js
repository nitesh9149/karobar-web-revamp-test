import { Fragment, useEffect } from "react";
import { OnboardingFlow } from "@/features/authentication/components/onboarding-flow";
import { NextSeo } from "next-seo";
import Cookies from "js-cookie";
import {
  AMOUNT_VISIBILITY_KEY,
  APPLOCK_STATUS,
  BUSINESS_IDX,
  FEATURE_SETTING_KEY,
  PREFERENCES_KEY,
  SIDEBAR_KEY,
  STAFF_ROLES,
  TOKEN_KEY,
  TRANSACTION_SETTINGS_KEY,
} from "@/data/constants";
import { useQueryClient } from "@tanstack/react-query";
import { useUserStore } from "@/stores/user";
import { useRouter } from "next/router";

export default function LoginPage() {
  const router = useRouter();

  const queryClient = useQueryClient();
  const reset = useUserStore((state) => state.reset);

  useEffect(() => {
    reset();

    Cookies.remove(BUSINESS_IDX);
    Cookies.remove(TOKEN_KEY);
    Cookies.remove(APPLOCK_STATUS);
    localStorage.removeItem("isMultiusersVideo");
    localStorage.removeItem(SIDEBAR_KEY);
    localStorage.removeItem(PREFERENCES_KEY);
    localStorage.removeItem(AMOUNT_VISIBILITY_KEY);
    localStorage.removeItem(FEATURE_SETTING_KEY);
    localStorage.removeItem(TRANSACTION_SETTINGS_KEY);
    localStorage.removeItem(STAFF_ROLES);
    localStorage.removeItem(APPLOCK_STATUS);

    queryClient.clear();
  }, [queryClient, reset]);

  return (
    <Fragment>
      <NextSeo title="Login" />
      <div className="2xl:grid place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto">
        <OnboardingFlow />
      </div>
    </Fragment>
  );
}
