import { SubscriptionExpiry } from "@/features/subscription/components/subscription-expiry";
import { UpgradePlanSection } from "@/features/subscription/components/upgrade-plan-section";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { useBusinessStore } from "@/stores/business";
import { cn } from "@/utils";
import { NextSeo } from "next-seo";
import Script from "next/script";
import { Fragment } from "react";

function UpgradePlanPage() {
  const role = useBusinessStore((state) => state.role);
  const isAdmin = false ?? role === "Admin";
  return (
    <Fragment>
      <NextSeo title="Upgrade Plan" />
      <div
        className={cn(
          "place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto",
          isAdmin ? "2xl:grid " : "grid"
        )}
      >
        {isAdmin ? <UpgradePlanSection /> : <SubscriptionExpiry />}
      </div>

      <Script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/crypto-js.min.js" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/hmac-sha256.min.js" />
      <Script src="https://cdnjs.cloudflare.com/ajax/libs/crypto-js/3.1.9-1/enc-base64.min.js" />
    </Fragment>
  );
}

ProtectedLayoutWrapper(UpgradePlanPage);
export default UpgradePlanPage;
