"use client";
import React from "react";
import { cn } from "@/lib/utils";
import { useSelectedLayoutSegment } from "next/navigation";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { BrowseCard } from "@/components/browse-card";

export function ItemCard({ type = "parties", text, icon }) {
  const segment = useSelectedLayoutSegment();
  const active = segment === type;
  return (
    <li className="flex flex-col">
      <BrowseCard active={active} href={`/recycle-bin/${type}`}>
        <div className="flex gap-3 items-center flex-grow">
          <span
            aria-hidden
            className={cn(
              "hover:text-icon-hover",
              active ? "text-icon-active" : "text-icon-icon"
            )}
          >
            {icon}
          </span>
          <div className="flex flex-col gap-1">
            <BodyMd weight={active ? "600" : "400"}>
              {type === "others" ? "Others" : text}
            </BodyMd>
            <BodySm className={cn(active && "font-medium")}>0 {text}</BodySm>
          </div>
        </div>
      </BrowseCard>
    </li>
  );
}

export function ItemsList({ children }) {
  return (
    <ul className="mr-1 min-h-0 overflow-y-scroll scrollbar-thin flex-1">
      {children}
    </ul>
  );
}
