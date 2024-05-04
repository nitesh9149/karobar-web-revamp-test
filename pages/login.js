import { Fragment } from "react";
import { OnboardingFlow } from "@/components/login/onboarding-flow";
import Head from "next/head";

function addSuffix(title) {
  return `${title} - Karobar`;
}

export default function LoginPage() {
  return (
    <Fragment>
      <Head>
        {/* <title>{addSuffix("Login")}</title> */}
        <MetaTitle title="Login" />
      </Head>
      <div className="2xl:flex items-center justify-center relative bg-background md:bg-secondary p-10  px-6 scrollbar-thin h-full overflow-y-auto">
        <OnboardingFlow />
      </div>
    </Fragment>
  );
}

function MetaTitle({ title }) {
  return <title>{`${title} - Karobar`}</title>;
}
