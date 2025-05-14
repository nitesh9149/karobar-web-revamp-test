import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { BodyMd, BodySm, HeadingXl } from "@/components/ui/typography";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { useRef } from "react";
import { useToast } from "@/hooks/use-toast";
import { writeTextToClipboard } from "@/utils";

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
        <HeadingXl className="mb-2">Earn up to 1 Lakh Bonus</HeadingXl>
        <BodyMd className="text-default-secondary">
          Share the app with your friends to earn {Number(commissionPercentage)}
          % commission when they subscribe the plan and they also get{" "}
          {Number(discountPercentage)}% discount.
        </BodyMd>
        <div className="mt-6">
          <Label htmlFor="referralLink">Referral Link</Label>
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
export { ReferralLinkSection };
