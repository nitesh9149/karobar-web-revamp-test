import { BodySm, HeadingLg } from "@/components/ui/typography";
import { DashboardCard, DashboardContent } from "./dashboard-card";
import { CopyIcon } from "@/components/icons";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { Trans, useTranslation } from "@/lib/next-i18next";
import { useReferAndEarnSummary } from "@/features/refer-and-earn/queries-mutations";
import { writeTextToClipboard } from "@/utils";
import { useToast } from "@/hooks/use-toast";
import { region } from "@/config/region";

function ReferAndWinCard() {
  const { t } = useTranslation();
  const enableReferAndEarnOrWin = region.enableReferAndEarnOrWin;
  const { data: referAndEarnDataSummary, isLoading } = useReferAndEarnSummary();

  const referAndWinSummary = referAndEarnDataSummary?.refer_and_win;
  const months = Math.floor(
    referAndWinSummary?.default_reward_subscription_days / 30,
  );
  const { toast } = useToast();

  function handleCopy() {
    const text = `${process.env.NEXT_PUBLIC_REFER_INVITATION_URL}/${referAndEarnDataSummary?.code}`;
    writeTextToClipboard(text);
    toast({
      intent: "successOutline",
      title: t("linkCopiedToClipboard"),
    });
  }

  if (isLoading || !referAndWinSummary || !enableReferAndEarnOrWin) {
    return null;
  }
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
              values={{
                coins: referAndWinSummary?.default_reward_coins,
                period: months,
              }}
              components={{
                bold: <span className="font-semibold text-default" />,
              }}
            />
          </BodySm>
        </div>
        {referAndEarnDataSummary?.code && (
          <Button
            onClick={(e) => {
              handleCopy();
            }}
            iconStart={CopyIcon}
            intent="neutralAccent"
            className="h-12"
          >
            {t("copyInviteLink")}
          </Button>
        )}
      </DashboardContent>
    </DashboardCard>
  );
}

export default ReferAndWinCard;
