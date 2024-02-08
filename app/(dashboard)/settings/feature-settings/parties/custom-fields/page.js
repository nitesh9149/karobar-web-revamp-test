import { ArrowLeftIcon } from "@/components/icons";
import { CustomFieldItems } from "@/components/settings/parties/custom-field-items";
import { CustomFieldsOpenDialog } from "@/components/settings/parties/custom-fields-dialog";
import { GoBackButton } from "@/components/ui/go-back-button";
import { IconButton } from "@/components/ui/icon-button";
import { HeadingLg } from "@/components/ui/typography";
import React from "react";

const CustomFeildsPage = () => {
  return (
    <div className="w-full lg:max-w-[620px] min-h-full px-8">
      <CustomFieldItems />
    </div>
  );
};

export default CustomFeildsPage;
