import { ContactSupportDialog } from "./contact-support-dialog";
import { Button, ButtonLink } from "./ui/button";
import { BodyMd, HeadingLg } from "./ui/typography";
import { ChevronRight } from "./icons";
import Image from "next/image";

function NeedAssistanceSection() {
  return (
    <div className="flex items-center justify-center sm:justify-between md:justify-between lg:justify-between flex-wrap gap-4 p-6 mb-4 border border-soft rounded-5 bg-secondary">
      <div>
        <HeadingLg className="pb-3">Need Assistance for any issue?</HeadingLg>
        <BodyMd weight={"400"} className="text-default-secondary pb-5">
          You can create a support ticket for any issues or enquiry and we will
          get back to you soon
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
      <Image
        alt="Help and supports illustration"
        width={120}
        height={120}
        unoptimized={true}
        src="/img/help-support-hd.png"
      />
    </div>
  );
}

export { NeedAssistanceSection };
