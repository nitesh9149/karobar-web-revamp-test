import { MobileInvitationCard } from "@/components/mobile-invitation-card";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { cn } from "@/utils";
import { NextSeo } from "next-seo";
import { Fragment } from "react";

function MobileInvitationPage() {
  return (
    <Fragment>
      <NextSeo title="Mobile Invitation" />
      <div
        className={cn(
          "grid place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto"
        )}
      >
        <MobileInvitationCard />
      </div>
    </Fragment>
  );
}

ProtectedLayoutWrapper(MobileInvitationPage);
export default MobileInvitationPage;
