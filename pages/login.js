import { Fragment } from "react";
import { OnboardingFlow } from "@/components/login/onboarding-flow";
import { NextSeo } from "next-seo";

export default function LoginPage() {
  return (
    <Fragment>
      <NextSeo title="Login" />
      <div className="2xl:flex items-center justify-center relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto">
        <OnboardingFlow />
      </div>
    </Fragment>
  );
}
