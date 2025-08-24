import Script from "next/script";
import { SubscriptionExpiry } from "@/features/subscription/components/subscription-expiry";
import { UpgradePlanSection } from "@/features/subscription/components/upgrade-plan-section";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { useBusinessStore } from "@/stores/business";
import { cn } from "@/utils";
import { Fragment } from "react";
import { NextSeo } from "@/lib/next-seo";

function UpgradePlanPage() {
  const role = useBusinessStore((state) => state.role);
  console.log({ role });
  const isAdmin = role === "admin";
  console.log({ isAdmin });
  return (
    <Fragment>
      <NextSeo title="upgradePlan" />
      <div
        className={cn(
          "place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto",
          isAdmin ? "2xl:grid " : "grid",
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
