import React from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { ManageStylesAndColorsSection } from "@/components/settings/invoice-print/manage-styles-and-colors";
import { Skeleton } from "@/components/ui/skeleton";
import { NextSeo } from "next-seo";

const StylesAndColorsPage = () => {
  return (
    <>
      <NextSeo title="Invoice Styles & Color" />
      <Page className="bg-secondary px-8 space-y-6">
        <PageHeader back title="Invoice Styles & Color" />
        <div className="space-y-8">
          <ManageStylesAndColorsSection />
        </div>
      </Page>
    </>
  );
};

const StylesSkeleton = () => {
  return (
    <div className="flex gap-4 items-start">
      <Skeleton className="p-6 rounded-[16px] w-full md:w-[480px] aspect-[1.1]" />
      <Skeleton className="p-4 aspect-[0.8] rounded-4 w-full " />
    </div>
  );
};

SettingsLayoutWrapper(StylesAndColorsPage);
export default StylesAndColorsPage;
