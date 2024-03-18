import React from "react";
import { BodyMd, HeadingLg } from "../ui/typography";

export const ComponentHeader = ({ title, amount = "3", children }) => {
  return (
    <div className="w-full flex items-start justify-between mb-8">
      <div className="space-y-1.5">
        <HeadingLg>Deleted {title}</HeadingLg>
        <BodyMd weight="400" className="text-default-secondary">
          {amount} {title === "Others" ? "Records" : title}
        </BodyMd>
      </div>
      <div className="flex gap-2 items-center">{children}</div>
    </div>
  );
};
