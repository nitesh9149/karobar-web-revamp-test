import { BusinessForm } from "@/components/business-tools/business-cards/business-form";
import { SelectBusinessCard } from "@/components/business-tools/business-cards/select-business-card";
import { Page, PageHeader } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import Head from "next/head";
import { useState } from "react";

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
  return (
    <Page className="2xl:w-fit 2xl:mx-auto">
      <Head>
        <title>Generate Your Business Card</title>
      </Head>
      <header className="pb-6">
        <PageHeader title="Generate Your Business Card"></PageHeader>
      </header>
      <div className="flex justify-between flex-wrap gap-8">
        <div className="flex-grow 2xl:flex-grow-0">
          <BusinessForm
            formValues={formValues}
            setFormValues={setFormValues}
            handleValueChange={handleValueChange}
            removeFile={removeFile}
          />
        </div>
        <div className="overflow-x-auto w-full sm:w-fit">
          <div className="w-[396px] sm:w-[583px]">
            <SelectBusinessCard formValues={formValues} />
          </div>
        </div>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(BusinessCardsPage);
export default BusinessCardsPage;
