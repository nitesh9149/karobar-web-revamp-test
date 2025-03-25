import { cn } from "@/utils";
import { NextSeo } from "next-seo";
import { Fragment } from "react";
import { useTranslation } from "next-i18next";
import { MobileInvitationCard } from "@/components/mobile-invitation-card";
import { ProtectedLayoutWrapper } from "@/layouts/protected";

function MobileInvitationPage() {
  const { t } = useTranslation();
  return (
    <Fragment>
      <NextSeo title={t("mobileInvitation")} />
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
