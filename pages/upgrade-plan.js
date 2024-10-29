import { UpgradePlanSection } from "@/features/subscription/components/upgrade-plan-section";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { NextSeo } from "next-seo";
import Script from "next/script";
import { Fragment } from "react";
import { UpgradePlanSection } from "@/features/subscription/components/upgrade-plan-section";

function UpgradePlanPage() {
  return (
    <Fragment>
      <NextSeo title="Upgrade Plan" />
      <div className="2xl:grid place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto">
        <UpgradePlanSection />
      </div>
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/crypto-js.min.js" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/hmac-sha256.min.js" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/enc-base64.min.js" />
    </Fragment>
  );
}

ProtectedLayoutWrapper(UpgradePlanPage);
export default UpgradePlanPage;
