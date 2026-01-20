import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BodyMd, BodySm, BodyXs, HeadingXl } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { writeTextToClipboard } from "@/utils";
import { CrownIcon, KarobarCoin } from "@/components/icons";

function ReferralLinkSection({
  code,
  commissionPercentage,
  discountPercentage,
}) {
  const { toast } = useToast();
  const inputRef = useRef();
  function handleCopy() {
    let text = inputRef.current.value;
    if (text) {
      writeTextToClipboard(text);
      toast({
        intent: "successOutline",
        title: "Link Copied!",
      });
    } else {
      toast({
        intent: "destructiveOutline",
        title: "There is no link to copy!",
      });
    }
  }
  return (
    <section className="flex justify-between bg-secondary p-8 mt-6 mb-6 rounded-5 flex-wrap gap-4">
      <div className="md:max-w-[75%]">
        <HeadingXl className="mb-2">Invite Friends. Get Rewarded.</HeadingXl>
        <BodyMd className="text-default-secondary">
          Share your invite link and earn
        </BodyMd>
        <div className="flex gap-3 mt-6">
          <GetCoinsCard />
          <GetPremiumCard />
        </div>
        <div className="mt-6">
          <Label htmlFor="referralLink">Your Invite Link</Label>
          <div className="flex gap-1.5 max-w-[400px] mb-3 mt-1">
            <Input
              id="referralLink"
              value={code ? `https://karobar.link/${code}` : ""}
              readOnly={true}
              ref={inputRef}
              placeholder="Enter the referral link"
            />
            <Button
              onClick={(e) => {
                handleCopy();
              }}
              intent="primary"
            >
              Copy
            </Button>
          </div>
          <BodySm className="text-default-tertiary">
            *Only successful referral will get you reward.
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
const GetCoinsCard = () => {
  return (
    <div className="bg-surface-warning p-3 rounded-4 space-y-3">
      <KarobarCoin />
      <div className="space-y-1">
        <BodySm className="font-semibold text-default">Get 150 Coins</BodySm>
        <BodyXs>For each friend who joins</BodyXs>
      </div>
    </div>
  );
};

const GetPremiumCard = () => {
  return (
    <div className="bg-surface-orange p-3 rounded-4 space-y-3">
      <CrownIcon />
      <div className="space-y-1">
        <BodySm className="font-semibold text-default">
          Get 1 Month Premium
        </BodySm>
        <BodyXs>For each friend who upgrades</BodyXs>
      </div>
    </div>
  );
};
export { ReferralLinkSection };
