import { Fragment, useEffect, useState } from "react";
import { OnboardingFlow } from "@/components/login/onboarding-flow";
import { NextSeo } from "next-seo";
import { RedirectLoader } from "@/components/redirect-loader";

export default function LoginPage() {
  const [isMounted, setIsMounted] = useState(false);

  useEffect(() => {
    setIsMounted(true);
  }, []);

  return !isMounted ? (
    <RedirectLoader portal={false}>Setting up Translations...</RedirectLoader>
  ) : (
    <Fragment>
      <NextSeo title="Login" />
      <div className="2xl:flex items-center justify-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto">
        <OnboardingFlow />
      </div>
    </Fragment>
  );
}
