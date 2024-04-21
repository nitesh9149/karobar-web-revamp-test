import { GreetingForm } from "@/components/business-tools/greeting-cards/greeting-form";
import { SelectGreetingCard } from "@/components/business-tools/greeting-cards/select-greeting-card";
import { DownloadIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { HeadingMd } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useRef, useState } from "react";

function GreetingCardDetailpage() {
  let defaultValues = {
    businessName: "Hamro Pasal",
    businessAddress: "Itahari, Morang",
    contactNumber: "+977 9812345678",
    businessImage: null,
    message: "Happy Maha Shivaratri 2080",
  };
  const [formValues, setFormValues] = useState(defaultValues);
  const selectGreetingCardRef = useRef();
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
  function downloadCard() {
    if (selectGreetingCardRef.current) {
      selectGreetingCardRef.current.downloadCard();
    }
  }

  return (
    <Page>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader back title="Maha Shivratri" />
        <PageActions className="w-full sm:w-fit ml-0 sm:ml-auto">
          <Button
            onClick={(e) => {
              downloadCard();
            }}
            className="rounded-5 w-full sm:w-fit"
            iconStart={DownloadIcon}
          >
            Download Card
          </Button>
        </PageActions>
      </header>
      <div className="2xl:w-fit 2xl:mx-auto pt-6 flex justify-between flex-wrap gap-8">
        <div className="w-full md:w-auto">
          <HeadingMd className="pb-6">Your Details</HeadingMd>
          <GreetingForm
            formValues={formValues}
            handleValueChange={handleValueChange}
            removeFile={removeFile}
          />
        </div>
        <SelectGreetingCard
          formValues={formValues}
          ref={selectGreetingCardRef}
        />
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(GreetingCardDetailpage);
export default GreetingCardDetailpage;
