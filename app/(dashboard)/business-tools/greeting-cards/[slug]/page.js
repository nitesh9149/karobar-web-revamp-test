import { GreetingForm } from "@/components/business-tools/greeting-cards/greeting-form";
import { DownloadIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { HeadingMd } from "@/components/ui/typography";

function GreetingCardDetailpage() {
  return (
    <Page>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader back title="Maha Shivratri" />
        <PageActions className="w-full sm:w-fit ml-0 sm:ml-auto">
          <Button
            className="rounded-5 w-full sm:w-fit"
            iconStart={DownloadIcon}
          >
            Download Card
          </Button>
        </PageActions>
      </header>
      <div className="pt-6 flex justify-between flex-wrap gap-8">
        <div className="flex-grow">
            <HeadingMd className="pb-6">Your Details</HeadingMd>
            <GreetingForm />
        </div>
      </div>
    </Page>
  );
}
export default GreetingCardDetailpage;
