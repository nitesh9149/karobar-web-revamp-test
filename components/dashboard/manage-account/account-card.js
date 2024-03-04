"use client";
import React from "react";
import { cn } from "@/lib/utils";
import { useSelectedLayoutSegment } from "next/navigation";
import { BodyMd } from "@/components/ui/typography";
import { BrowseCard } from "@/components/browse-card";

export function AccountCard({
  type,
  title = "Cash",
  balance = "20,000",
  balanceType = "debit",
  icon,
}) {
  const segment = useSelectedLayoutSegment();
  const active = segment === type;
  return (
    <li className="flex flex-col">
      <BrowseCard active={active} href={`/manage-account/${type}`}>
        <div className="flex gap-3 items-center flex-grow">
          <span aria-hidden>{icon}</span>
          <BodyMd weight={active ? "600" : "500"}>{title}</BodyMd>
          <BodyMd
            weight={active ? "500" : "400"}
            className={cn(
              "ml-auto text-primary-hover",
              balanceType === "debit" && "text-secondary-hover"
            )}
          >
            Rs. {balance}
          </BodyMd>
        </div>
      </BrowseCard>
    </li>
  );
}

export function AccountList({ children }) {
  return <ul className="min-h-0 flex-1">{children}</ul>;
}
