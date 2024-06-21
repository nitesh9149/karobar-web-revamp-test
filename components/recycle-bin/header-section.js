import React from "react";
import { BodyMd, HeadingLg } from "../ui/typography";

export const HeaderSection = ({ title, count = "3", children }) => {
  return (
    <section className="w-full flex items-start justify-between mb-8">
      <div className="space-y-1.5">
        <HeadingLg>Deleted {title}</HeadingLg>
        <BodyMd weight="400" className="text-default-secondary">
          {count} {title === "Others" ? "Records" : title}
        </BodyMd>
      </div>
      <div className="flex gap-2 items-center">{children}</div>
    </section>
  );
};
