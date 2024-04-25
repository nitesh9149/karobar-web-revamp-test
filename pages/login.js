import { Fragment } from "react";
import { OnboardingFlow } from "@/components/login/onboarding-flow";

export default function AuthIndexPage() {
  return (
    <Fragment>
      <div className="2xl:flex items-center justify-center relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto">
        <OnboardingFlow />
      </div>
    </Fragment>
  );
}
