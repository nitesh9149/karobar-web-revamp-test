"use client";
import { BusinessForm } from "@/components/business-tools/business-cards/business-form";
import { SelectBusinessCard } from "@/components/business-tools/business-cards/select-business-card";
import { SelectBusinessCardMobile } from "@/components/business-tools/business-cards/select-business-card-mobile";
import { Page, PageHeader } from "@/components/ui/page";
import useMedia from "@/components/useMedia";
import { useState } from "react";

function BusinessCardsPage() {
  // breakpoint where cards become small and slider changes to scroll to view cards
  const isBreakpoint = useMedia("(max-width: 640px)", false);
  let defaultValues = {
    yourName: "Ram Karki",
    businessName: "Hamro Pasal",
    businessAddress: "Itahari, Morang",
    contactNumber: "+977 9812345678",
    businessEmail: "contact@hamropasal.com",
    businessImage: null,
  };
  const [formValues, setFormValues] = useState(defaultValues);
  return (
    <Page>
      <header className="pb-6">
        <PageHeader title="Generate Your Business Card"></PageHeader>
      </header>
      <div className="flex justify-between flex-wrap gap-8">
        <div className="flex-grow">
          <BusinessForm handleValuePass={setFormValues} />
        </div>
        <div className="overflow-x-auto">
          <div className="max-w-[625px] p-1">
            {isBreakpoint ? (
              <SelectBusinessCardMobile formValues={formValues} />
            ) : (
              <SelectBusinessCard formValues={formValues} />
            )}
          </div>
        </div>
      </div>
    </Page>
  );
}
export default BusinessCardsPage;
