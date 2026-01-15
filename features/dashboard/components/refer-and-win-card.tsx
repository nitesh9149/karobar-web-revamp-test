import { BodySm, HeadingLg } from "@/components/ui/typography";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { CopyIcon, ReferGiftSmallSvg } from "@/components/icons";
import { Button } from "@/components/ui/button";

function ReferAndWinCard() {
  return (
    <DashboardCard className="border-none bg-secondary">
      <DashboardContent className="px-5 py-5">
        <ReferGiftSmallSvg />
        <div className="space-y-2 mb-5 pr-7">
          <HeadingLg>Invite Friends. Get Rewarded.</HeadingLg>
          <BodySm>
            Share your invite link and earn{" "}
            <span className="font-semibold text-default">150 Coins</span> when
            your friends join, and{" "}
            <span className="text-default font-semibold">1 Month Free</span>{" "}
            when your friend upgrades.
          </BodySm>
        </div>
        <Button iconStart={CopyIcon} intent="neutralAccent" className="h-12">
          Copy Invite Link
        </Button>
      </DashboardContent>
    </DashboardCard>
  );
}

export default ReferAndWinCard;
