import Link from "next/link";
import { ContactSupportDialog } from "./contact-support-dialog";
import { buttonVariants } from "./ui/button";
import { BodyMd, HeadingLg } from "./ui/typography";
import { ChevronRight } from "./icons";
import Image from "next/image";
function NeedAssistanceSection() {
  return (
    <div className="flex items-center justify-center sm:justify-between md:justify-between lg:justify-between flex-wrap gap-4 p-6 mb-4 border border-soft rounded-5 bg-secondary">
      <div>
        <HeadingLg className="pb-3">Need Assistance for any issue?</HeadingLg>
        <BodyMd weight={"400"} className="text-default-secondary pb-5">
          Don&apos;t worry we&apos;re here for you
        </BodyMd>
        <div className="flex flex-wrap gap-3">
          <ContactSupportDialog />
          <Link
            className={buttonVariants({
              size: "3",
              intent: "outline",
            })}
            href="/help-and-supports/support-messages"
          >
            <span>View All Support Messages</span>
            <span aria-hidden>
              <ChevronRight />
            </span>
          </Link>
        </div>
      </div>
      <Image
        alt="Help and supports illustration"
        width={120}
        height={120}
        src="/img/help-support.png"
      />
    </div>
  );
}

export { NeedAssistanceSection };
