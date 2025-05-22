import { cn } from "@/utils";
import { Fragment } from "react";
import { MobileInvitationCard } from "@/components/mobile-invitation-card";
import { ProtectedLayoutWrapper } from "@/layouts/protected";
import { NextSeo } from "@/lib/next-seo";

function MobileInvitationPage() {
  return (
    <Fragment>
      <NextSeo title="mobileInvitation" />
      <div
        className={cn(
          "grid place-items-center relative bg-background md:bg-secondary p-10 px-6 scrollbar-thin h-full overflow-y-auto",
        )}
      >
        <MobileInvitationCard />
      </div>
    </Fragment>
  );
}

ProtectedLayoutWrapper(MobileInvitationPage);

export default MobileInvitationPage;
