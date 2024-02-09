import React from "react";
import { Avatar, AvatarFallback, AvatarImage } from "../ui/avatar";
import { BodyMd, BodySm } from "../ui/typography";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";

export function PartiesCard({ id }) {
  const segment = useSelectedLayoutSegment();
  const active = +segment === id;
  return (
    <li className="flex flex-col">
      <Link
        href={`/parties/${id}`}
        className={cn(
          "relative cursor-pointer border-l-2 border-transparent hover:border-primary py-4 px-6",
          active
            ? "bg-surface-primary hover:bg-surface-primary-hover border-primary"
            : "bg-background hover:shadow-3 hover:z-10"
        )}
      >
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
      </Link>
    </li>
  );
}
