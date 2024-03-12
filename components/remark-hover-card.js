import React from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/hover-card";

export default function RemarkHoverCard({ remark }) {
  return (
    <HoverCard>
      <HoverCardTrigger className="inline-block max-w-32 truncate">
        {remark}
      </HoverCardTrigger>
      <HoverCardContent>{remark}</HoverCardContent>
    </HoverCard>
  );
}
