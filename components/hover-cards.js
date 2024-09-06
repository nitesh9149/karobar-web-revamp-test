import React from "react";
import { HoverCard, HoverCardContent, HoverCardTrigger } from "./ui/hover-card";
import { cn } from "@/utils";

export function RemarkHoverCard({ remark, className }) {
  return (
    <HoverCard>
      <HoverCardTrigger
        className={cn("inline-block max-w-32 truncate", className)}
      >
        {remark}
      </HoverCardTrigger>
      <HoverCardContent>{remark}</HoverCardContent>
    </HoverCard>
  );
}

export function TextHoverCard({ text, className }) {
  if (!text) return null;
  return (
    <HoverCard>
      <HoverCardTrigger
        className={cn("inline-block max-w-32 truncate", className)}
      >
        {text}
      </HoverCardTrigger>
      <HoverCardContent>{text}</HoverCardContent>
    </HoverCard>
  );
}
