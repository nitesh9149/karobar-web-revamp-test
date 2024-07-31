import React, { Fragment } from "react";
import { BusinessProfileForm } from "@/components/settings/business-profile-form";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { NextSeo } from "next-seo";
import { Skeleton } from "@/components/ui/skeleton";
import { useBusinessDetail } from "@/features/business/queries-mutations";

const BusinessProfilePage = () => {
  const { data, isLoading, isFetching } = useBusinessDetail();
  return (
    <Fragment>
      <NextSeo title="Business Profile" />
      <Page className="space-y-6">
        <PageHeader title="Business Profile" />
        <div className="md:max-w-[620px] ">
          {/* We don't want to show form with stale data if it is being fetched in the background */}
          {isLoading || isFetching ? (
            <Skeleton className="rounded-5 h-32" />
          ) : (
            <BusinessProfileForm businessDetail={data} />
          )}
        </div>
      </Page>
    </Fragment>
  );
};

SettingsLayoutWrapper(BusinessProfilePage);
export default BusinessProfilePage;
