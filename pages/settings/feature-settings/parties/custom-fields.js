import React from "react";
import { CustomFieldItems } from "@/features/parties/components/custom-field-items";
import { Page } from "@/components/ui/page";
import { SettingsLayoutWrapper } from "@/layouts/settings";

const CustomFieldsPage = () => {
  return (
    <Page className="px-8 max-w-[620px]">
      <CustomFieldItems />
    </Page>
  );
};

SettingsLayoutWrapper(CustomFieldsPage);
export default CustomFieldsPage;
