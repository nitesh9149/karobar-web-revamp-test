import { Button, ButtonLink } from "../ui/button";
import { BodyMd, HeadingLg } from "../ui/typography";
import { ChevronRight } from "../icons";
import { ContactSupportDialog } from "../contact-support-dialog";

function ReportIssueSection() {
  return (
    <div className="flex items-center justify-center sm:justify-between md:justify-between lg:justify-between flex-wrap gap-4 p-6 mb-4 border border-soft rounded-5 bg-secondary">
      <div className="w-full">
        <HeadingLg className="pb-3">Report an Issue?</HeadingLg>
        <BodyMd weight={"400"} className="text-default-secondary pb-5">
          We&apos;re here to help!<br /> Just let us know what you need.
        </BodyMd>
        <div className="flex flex-wrap gap-3">
          <ContactSupportDialog>
            <Button size="2" className="w-full sm:w-auto">
              <span>Contact Support</span>
            </Button>
          </ContactSupportDialog>
          <ButtonLink
            className="w-full sm:w-auto"
            size="2"
            intent="outline"
            iconEndClassName="transition ease-in-out duration-500 group-hover:translate-x-1 group-hover:duration-500"
            href="/help-and-supports/support-messages"
            iconEnd={ChevronRight}
          >
            <span>View All Support Messages</span>
          </ButtonLink>
        </div>
      </div>
    </div>
  );
}

export { ReportIssueSection };
