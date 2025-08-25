import { BusinessForm } from "@/features/business-cards/components/business-form";
import { Page, PageHeader } from "@/components/ui/page";
import { SelectBusinessCard } from "@/features/business-cards/components/select-business-card";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useUserStore } from "@/stores/user";
import { useState } from "react";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

import { NextSeo } from "@/lib/next-seo";
import { useTranslation } from "@/lib/next-i18next";

function BusinessCardsPage() {
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);
  const businessData = useBusinessStore(useShallow((state) => state.business));

  const defaultValues = {
    yourName: user.fullName || "",
    businessName: businessData?.name || "",
    businessAddress: businessData?.address || "",
    contactNumber: businessData?.phoneNumber || "",
    businessEmail: businessData?.email || "",
    businessImage: businessData?.photo || "",
  };

  const [formValues, setFormValues] = useState(defaultValues);

  function handleValueChange(e) {
    if (e.target.type == "file") {
      setFormValues((v) => ({ ...v, [e.target.id]: e.target.files[0] }));
    } else {
      setFormValues((v) => ({ ...v, [e.target.id]: e.target.value }));
    }
  }

  function removeFile() {
    setFormValues((v) => ({ ...v, ["businessImage"]: null }));
  }

  return (
    <Page className="2xl:w-fit 2xl:mx-auto">
      <NextSeo title="generateYourBusinessCard" />
      <header className="pb-12">
        <PageHeader title="generateYourBusinessCard" />
      </header>
      <div className="flex justify-between flex-wrap gap-8">
        <div className="flex-grow 2xl:flex-grow-0">
          <BusinessForm
            formValues={formValues}
            removeFile={removeFile}
            handleValueChange={handleValueChange}
          />
        </div>
        <div className="overflow-x-auto w-full sm:w-fit px-1 pb-1">
          <div className="w-[396px] sm:w-[583px] hidden sm:block">
            <SelectBusinessCard
              formValues={formValues}
              restoreToDefaultForm={() => setFormValues(defaultValues)}
            />
          </div>
        </div>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(BusinessCardsPage);
export default BusinessCardsPage;
