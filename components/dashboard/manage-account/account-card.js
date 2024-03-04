"use client";
import React from "react";
import { cn } from "@/lib/utils";
import Link from "next/link";
import { useSelectedLayoutSegment } from "next/navigation";
import { BodyMd } from "@/components/ui/typography";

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
      <Link
        href={`/manage-account/${type}`}
        className={cn(
          "relative cursor-pointer border-l-2 border-transparent hover:border-primary py-4 px-6",
          active
            ? "bg-surface-primary hover:bg-surface-primary-hover border-primary"
            : "bg-background hover:shadow-3 hover:z-10"
        )}
      >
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
      </Link>
    </li>
  );
}

export function AccountList({ children }) {
  return <ul className="min-h-0 flex-1">{children}</ul>;
}
