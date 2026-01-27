import { BodySm, HeadingLg } from "@/components/ui/typography";
import { DashboardCard, DashboardContent } from "./dashboard-card";
import { CopyIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Trans, useTranslation } from "@/lib/next-i18next";

function ReferAndWinCard() {
  const { t } = useTranslation();
  return (
    <DashboardCard className="border-none bg-secondary">
      <DashboardContent className="px-5 py-5">
        <Image
          src="/img/refer-earn.png"
          alt="Refer and Earn"
          width={58}
          height={64}
        />
        <div className="space-y-2 mb-5 mt-5 pr-7">
          <HeadingLg>{t("inviteFriendsGetRewarded")}</HeadingLg>
          <BodySm>
            <Trans
              i18nKey="inviteFriendsGetRewardedDescription"
              components={{
                bold: <span className="font-semibold text-default" />,
              }}
            />
          </BodySm>
        </div>
        <Button iconStart={CopyIcon} intent="neutralAccent" className="h-12">
          {t("copyInviteLink")}
        </Button>
      </DashboardContent>
    </DashboardCard>
  );
}

export default ReferAndWinCard;
