import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { BodyMd, BodySm } from "../ui/typography";
import { BrowseCard } from "../browse-card";
import { useRouter } from "next/router";
import { cn, getFirstLetterOfEveryWord } from "@/utils";

export function PartiesCard({ idx, name, image, balance, phoneNumber }) {
  const { query } = useRouter();
  const active = query.id === idx;

  const balanceType =
    balance === 0 ? "settled" : balance < 0 ? "give" : "recieve";

  const balanceClassName =
    balanceType === "settled"
      ? "text-default"
      : balanceType === "give"
      ? "text-error-hover"
      : "text-primary-hover";

  return (
    <li className=" flex flex-col">
      <BrowseCard active={active} href={`/parties/${idx}`}>
        <div className="flex gap-3">
          <Avatar size="2">
            <AvatarImage src={image} alt={`Avatar for ${name}`} />
            <AvatarFallback>{getFirstLetterOfEveryWord(name)}</AvatarFallback>
          </Avatar>

          <div className="flex flex-col flex-grow gap-0.5">
            <BodyMd className={cn(active ? "font-semibold" : "font-normal")}>
              {name}
            </BodyMd>

            <BodySm>{phoneNumber || "---"}</BodySm>
          </div>
          <div className="flex text-right flex-col gap-0.5">
            <BodyMd className={cn("font-medium", balanceClassName)}>
              Rs.{" "}
              {balanceType === "give" ? balance.toString().slice(1) : balance}
            </BodyMd>
            <BodySm>
              {balanceType === "settled"
                ? "Settled"
                : balanceType === "give"
                ? "To Give"
                : balanceType === "recieve"
                ? "To Recieve"
                : null}
            </BodySm>
          </div>
        </div>
      </BrowseCard>
    </li>
  );
}
