import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BodyMd, BodySm, BodyXs, HeadingXl } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { writeTextToClipboard } from "@/utils";
import { CrownIcon, KarobarCoin } from "@/components/icons";
import { useTranslation } from "@/lib/next-i18next";

function ReferralLinkSection({ code, referAndWinSummary }) {
  const { toast } = useToast();
  const inputRef = useRef();
  const { t } = useTranslation();
  function handleCopy() {
    let text = inputRef.current.value;
    writeTextToClipboard(text);
    toast({
      intent: "successOutline",
      title: t("linkCopiedToClipboard"),
    });
  }
  return (
    <section className="flex justify-between bg-secondary p-8 mt-6 mb-6 rounded-5 flex-wrap gap-4">
      <div className="md:max-w-[75%]">
        <HeadingXl className="mb-2">{t("inviteFriendsGetRewarded")}</HeadingXl>
        <BodyMd className="text-default-secondary">
          {t("shareYourInviteLinkAndEarn")}
        </BodyMd>
        <div className="flex gap-3 mt-6">
          <GetCoinsCard coins={referAndWinSummary?.default_reward_coins} />
          <GetPremiumCard
            period={referAndWinSummary?.default_reward_subscription_days}
          />
        </div>
        <div className="mt-6">
          <Label htmlFor="referralLink">{t("yourInviteLink")}</Label>
          <div className="flex gap-1.5 max-w-[400px] mb-3 mt-1">
            <Input
              id="referralLink"
              value={
                code
                  ? `${process.env.NEXT_PUBLIC_REFER_INVITATION_URL}/${code}`
                  : ""
              }
              readOnly={true}
              disabled
              ref={inputRef}
            />
            <Button
              onClick={(e) => {
                handleCopy();
              }}
              intent="primary"
            >
              {t("copy")}
            </Button>
          </div>
          <BodySm className="text-default-tertiary">
            {t("onlySuccessfulReferralWillGetReward")}
          </BodySm>
        </div>
      </div>
      <Image
        className="object-contain"
        width={172}
        height={191}
        src="/img/refer-earn.png"
        alt="refer and earn"
      />
    </section>
  );
}
const GetCoinsCard = ({ coins }) => {
  const { t } = useTranslation();
  return (
    <div className="bg-surface-warning p-3 rounded-4 space-y-3">
      <KarobarCoin />
      <div className="space-y-1">
        <BodySm className="font-semibold text-default">
          {t("getCoins", { coins: coins })}
        </BodySm>
        <BodyXs>{t("forEachFriendWhoJoins")}</BodyXs>
      </div>
    </div>
  );
};

const GetPremiumCard = ({ period }) => {
  const { t } = useTranslation();
  const months = Math.floor(period / 30);
  return (
    <div className="bg-surface-orange p-3 rounded-4 space-y-3">
      <CrownIcon />
      <div className="space-y-1">
        <BodySm className="font-semibold text-default">
          {t("getPremium", { months: months })}
        </BodySm>
        <BodyXs>{t("forEachFriendWhoUpgrades")}</BodyXs>
      </div>
    </div>
  );
};
export { ReferralLinkSection };
