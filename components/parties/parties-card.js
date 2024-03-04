import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { BodyMd, BodySm } from "../ui/typography";
import { useSelectedLayoutSegment } from "next/navigation";
import { BrowseCard } from "../browse-card";

export function PartiesCard({ id }) {
  const segment = useSelectedLayoutSegment();
  const active = +segment === id;
  return (
    <li className="flex flex-col">
      <BrowseCard active={active} href={`/parties/${id}`}>
        <div className="flex gap-3">
          <Avatar size="2">
            <AvatarImage src={undefined} alt="Shadcn" />
            <AvatarFallback>NG</AvatarFallback>
          </Avatar>
          <div className="flex flex-col gap-0.5 flex-grow">
            <BodyMd weight={active ? "600" : "400"}>Nisha Gautam</BodyMd>
            <BodySm>9812345678</BodySm>
          </div>
          <div className="flex flex-col gap-0.5">
            <BodyMd weight="500" className="text-primary-hover">
              Rs. 953
            </BodyMd>
            <BodySm>To Receive</BodySm>
          </div>
        </div>
      </BrowseCard>
    </li>
  );
}
