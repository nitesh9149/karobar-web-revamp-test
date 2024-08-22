import React from "react";
import { Empty, EmptyTitle } from "../ui/empty-state";
import Image from "next/image";

const NotFoundSection = ({ title = "No Transaction Found!", type = "" }) => {
  return (
    <Empty className="w-full pt-[77px] flex flex-col items-center justify-center gap-6">
      <figure className="relative size-[226px] overflow-hidden">
        <Image
          alt="not-found"
          src={`/img/${
            type === "items"
              ? "no-content.png"
              : type === "parties"
              ? "empty-list.webp"
              : "empty-transaction.png"
          }`}
          fill
        />
      </figure>
      <div className="max-w-96">
        <EmptyTitle>{title}</EmptyTitle>
      </div>
    </Empty>
  );
};

export { NotFoundSection };
