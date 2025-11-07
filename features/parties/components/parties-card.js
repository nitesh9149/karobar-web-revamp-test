import React from "react";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { useRouter } from "next/router";
import { cn, getInitialsOfFirstTwoWords } from "@/utils";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { Skeleton } from "@/components/ui/skeleton";
import Avatar from "@/components/avatar";
import { BrowseCard } from "@/components/browse-card";
import { getPartyStatus } from "../utils";
import { BALANCE_CLASSNAME_MAPPINGS, PARTY_STATUS } from "../constants";
import mixpanel from "@/lib/mixpanel";
import { useTranslation } from "next-i18next";

const BALANCE_LABEL_MAPPINGS = {
  [PARTY_STATUS.give]: "toGive",
  [PARTY_STATUS.receive]: "toReceive",
  [PARTY_STATUS.settled]: "settled",
};

function PartiesCard({ idx, name, image, balance, phoneNumber, address }) {
  const { query } = useRouter();
  const { t } = useTranslation();
  const active = query.id === idx;

  const currencyFormatter = useCurrencyPositionFormatter();

  const partyStatus = getPartyStatus(balance);
  const balanceClassName = BALANCE_CLASSNAME_MAPPINGS[partyStatus];
  const balanceLabel = t(BALANCE_LABEL_MAPPINGS[partyStatus]);

  return (
    <li className="flex flex-col">
      <BrowseCard
        active={active}
        href={`/parties/${idx}`}
        onClick={() => mixpanel.trackViewPartyDetails(false)}
      >
        <div className="flex items-start gap-3">
          <Avatar
            size="2"
            src={image}
            alt={`Avatar for ${name}`}
            className="flex-shrink-0"
            fallback={getInitialsOfFirstTwoWords(name)}
          />

          <div className="flex flex-col flex-grow gap-0.5">
            <BodyMd
              className={cn(
                "line-clamp-2 break-all",
                active ? "font-semibold" : "font-normal",
              )}
            >
              {name}
            </BodyMd>
            <BodySm>
              {address ? address : phoneNumber ? phoneNumber : "---"}
            </BodySm>
          </div>
          <div className="flex-shrink-0 flex text-right flex-col gap-0.5">
            <BodyMd className={cn("font-medium", balanceClassName)}>
              {currencyFormatter(Math.abs(balance))}
            </BodyMd>
            <BodySm>{balanceLabel}</BodySm>
          </div>
        </div>
      </BrowseCard>
    </li>
  );
}

function PartiesCardSkeleton({ n = 10 }) {
  return [...Array(n).keys()].map((id) => (
    <div key={id} className="py-4 px-6">
      <div className="flex gap-3">
        <Skeleton className="rounded-3 w-12 h-12" />
        <div className="flex flex-col flex-grow gap-2.5">
          <Skeleton className="h-2.5 rounded-5 w-1/2" />
          <Skeleton className="h-2.5 rounded-5" />
          <Skeleton className="h-2.5 rounded-5" />
        </div>
      </div>
    </div>
  ));
}

export { PartiesCard, PartiesCardSkeleton, BALANCE_LABEL_MAPPINGS };
