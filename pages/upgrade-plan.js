import { UpgradePlanSection } from "@/features/subscription/components/upgrade-plan-section";
import { NextSeo } from "next-seo";
import { Fragment } from "react";

export default function UpgradePlanPage() {
  return (
    <Fragment>
      <NextSeo title="Upgrade Plan" />
      <div className="2xl:grid place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto">
        <UpgradePlanSection />
      </div>
    </Fragment>
  );
}
