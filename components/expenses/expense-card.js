import React from "react";
import { BodyMd, BodySm } from "../ui/typography";
import { cn } from "@/utils";
import Link from "next/link";
import { useRouter } from "next/router";

export function ExpenseCard({ id }) {
  const router = useRouter();
  const active = +router.query.id === id;
  return (
    <li className="flex flex-col">
      <Link
        href={`/expenses/${id}`}
        className={cn(
          "relative cursor-pointer border-l-2 border-transparent hover:border-primary py-4 px-6",
          active
            ? "bg-surface-primary hover:bg-surface-primary-hover border-primary"
            : "bg-background hover:shadow-3 hover:z-10"
        )}
      >
        <div className="flex flex-col gap-0.5 flex-grow">
          <BodyMd weight={active ? "600" : "400"}>General</BodyMd>
          <BodySm>Rs. 50,3500</BodySm>
        </div>
      </Link>
    </li>
  );
}

export function ExpenseList({ children }) {
  return (
    <ul className="mr-1 min-h-0 overflow-y-scroll scrollbar-thin flex-1">
      {children}
    </ul>
  );
}
