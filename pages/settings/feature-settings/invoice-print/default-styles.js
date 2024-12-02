import React from "react";
import { Page, PageHeader } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";
import { ManageStylesAndColorsSection } from "@/components/settings/invoice-print/manage-styles-and-colors";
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

SettingsLayoutWrapper(StylesAndColorsPage);
export default StylesAndColorsPage;
