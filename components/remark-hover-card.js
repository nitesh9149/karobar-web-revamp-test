import React from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/hover-card";

export function RemarkHoverCard({ remark }) {
  return (
    <HoverCard>
      <HoverCardTrigger className="inline-block max-w-32 truncate">
        {remark}
      </HoverCardTrigger>
      <HoverCardContent>{remark}</HoverCardContent>
    </HoverCard>
  );
}

export function NameHoverCard({ name }) {
  return (
    <HoverCard>
      <HoverCardTrigger className="inline-block max-w-32 truncate">
        {name}
      </HoverCardTrigger>
      <HoverCardContent>{name}</HoverCardContent>
    </HoverCard>
  );
}
