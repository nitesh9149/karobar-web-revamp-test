import { BusinessForm } from "@/components/business-tools/business-cards/business-form";
import { SelectBusinessCard } from "@/components/business-tools/business-cards/select-business-card";
import { Page, PageHeader } from "@/components/ui/page";
import { useAuth } from "@/context/auth";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useBusinessDetail } from "@/query-mutations/business";
import Head from "next/head";
import { useEffect, useState } from "react";

function BusinessCardsPage() {
  const { user } = useAuth();
  const { data } = useBusinessDetail();
  let defaultValues = {
    yourName: "",
    businessName: "",
    businessAddress: "",
    contactNumber: "",
    businessEmail: "",
    businessImage: "",
  };
  const [formValues, setFormValues] = useState(defaultValues);
  useEffect(() => {
    if (data) {
      setFormValues({
        yourName: user?.fullName,
        businessName: data?.name,
        businessAddress: data?.address,
        contactNumber: data?.phone_number,
        businessEmail: data?.email,
        businessImage: data?.photo,
      });
    }
  }, [data]);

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
