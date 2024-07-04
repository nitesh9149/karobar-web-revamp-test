import { BodyMd, HeadingXl } from "@/components/ui/typography";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { ChangeLogList } from "@/components/change-logs/change-log-list";
import { Button } from "@/components/ui/button";
import { NextSeo } from "next-seo";
import { SendFeedbackDialog } from "@/components/help-and-supports/send-feedback-dialog";

export default function ChangeLog() {
  return (
    <>
      <NextSeo title="What's new" />
      <section className="px-6 pt-8">
        <div className="max-w-[690px] mx-auto">
          <header>
            <HeadingXl className="pb-3">Check out what&apos;s new</HeadingXl>
            <BodyMd className="text-default-secondary">
              Do you want to suggest new feature?{" "}
              <SendFeedbackDialog>
                <Button className="p-0 underline font-normal" intent="link">
                  Submit Request
                </Button>
              </SendFeedbackDialog>
            </BodyMd>
          </header>
          <div className="pt-10">
            <ChangeLogList />
          </div>
        </div>
      </section>
    </>
  );
}

DashboardLayoutWrapper(ChangeLog);
