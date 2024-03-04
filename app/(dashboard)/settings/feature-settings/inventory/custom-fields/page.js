import React from "react";
import { CustomFieldItems } from "@/components/settings/parties/custom-field-items";
import { Page } from "@/components/ui/page";

const InventoryCustomFieldsPage = () => {
  return (
    <Page className="px-8 max-w-[620px]">
      <CustomFieldItems />
    </Page>
  );
};

export default InventoryCustomFieldsPage;
