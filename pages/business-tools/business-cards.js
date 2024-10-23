import { BusinessForm } from "@/features/business-cards/components/business-form";
import { Page, PageHeader } from "@/components/ui/page";
import { SelectBusinessCard } from "@/features/business-cards/components/select-business-card";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useUserStore } from "@/stores/user";
import { NextSeo } from "next-seo";
import { useState } from "react";
import { useBusinessStore } from "@/stores/business";
import { useShallow } from "zustand/react/shallow";

function BusinessCardsPage() {
  let defaultValues = {
    yourName: "",
    businessName: "",
    businessAddress: "",
    contactNumber: "",
    businessEmail: "",
    businessImage: "",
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

  const user = useUserStore((state) => state.user);
  const businessData = useBusinessStore(useShallow((state) => state.business));
  function restoreToDefaultForm() {
    setFormValues({
      yourName: user.fullName || "",
      businessName: businessData?.name || "",
      businessAddress: businessData?.address || "",
      contactNumber: businessData?.phone_number || "",
      businessEmail: businessData?.email || "",
      businessImage: businessData?.photo || "",
    });
  }
  return (
    <Page className="2xl:w-fit 2xl:mx-auto">
      <NextSeo title="Generate Your Business Card" />
      <header className="pb-12">
        <PageHeader title="Generate Your Business Card"></PageHeader>
      </header>
      <div className="flex justify-between flex-wrap gap-8">
        <div className="flex-grow 2xl:flex-grow-0">
          <BusinessForm
            formValues={formValues}
            setFormValues={setFormValues}
            handleValueChange={handleValueChange}
            removeFile={removeFile}
            user={user}
            businessData={businessData}
          />
        </div>
        <div className="overflow-x-auto w-full sm:w-fit px-1 pb-1">
          <div className="w-[396px] sm:w-[583px]">
            <SelectBusinessCard
              formValues={formValues}
              restoreToDefaultForm={restoreToDefaultForm}
            />
          </div>
        </div>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(BusinessCardsPage, "use_business_cards");
export default BusinessCardsPage;
