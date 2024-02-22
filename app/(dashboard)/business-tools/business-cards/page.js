"use client";
import { BusinessForm } from "@/components/business-tools/business-cards/business-form";
import { SelectBusinessCard } from "@/components/business-tools/business-cards/select-business-card";
import { SelectBusinessCardMobile } from "@/components/business-tools/business-cards/select-business-card-mobile";
import { Page, PageHeader } from "@/components/ui/page";
import { createContext, useCallback, useEffect, useState } from "react";

export const BusinessContext = createContext();

const useMediaQuery = (width) => {
  const [targetReached, setTargetReached] = useState(false);

  const updateTarget = useCallback((e) => {
    if (e.matches) {
      setTargetReached(true);
    } else {
      setTargetReached(false);
    }
  }, []);

  useEffect(() => {
    const media = window.matchMedia(`(max-width: ${width}px)`);
    media.addListener(updateTarget);

    // Check on mount (callback is not called until a change occurs)
    if (media.matches) {
      setTargetReached(true);
    }

    return () => media.removeListener(updateTarget);
  }, []);

  return targetReached;
};
const BusinessContextProvider = ({ children }) => {
  let defaultFormValue = {
    businessAddress: "Itahari, Morang",
    businessEmail: "contact@hamropasal.com",
    businessImage: null,
    businessName: "Hamro Pasal",
    contactNumber: "+977 9812345678",
    yourName: "Ram Karki",
  };
  const [formValues, setFormValues] = useState(defaultFormValue);
  return (
    <BusinessContext.Provider value={{ formValues, setFormValues }}>
      {children}
    </BusinessContext.Provider>
  );
};
function BusinessCardsPage() {
  // breakpoint where cards become small and slider changes to scroll to view cards
  const isBreakpoint = useMediaQuery(640);
  return (
    <Page>
      <header className="pb-6">
        <PageHeader title="Generate Your Business Card"></PageHeader>
      </header>
      <div className="flex justify-between flex-wrap gap-8">
        <BusinessContextProvider>
          <div className="flex-grow">
            <BusinessForm />
          </div>
          <div className="overflow-x-auto">
            <div className="max-w-[625px] p-1">
              {isBreakpoint ? (
                <SelectBusinessCardMobile />
              ) : (
                <SelectBusinessCard />
              )}
            </div>
          </div>
        </BusinessContextProvider>
      </div>
    </Page>
  );
}
export default BusinessCardsPage;
