import * as React from "react";
import Image from "next/image";
import { Badge } from "../ui/badge";
import { BodyLg, BodyMd, BodySm, BodyXs } from "../ui/typography";
import { useDateFormatter } from "@/hooks/use-date-formatter";

const SupportMessageDialog = React.forwardRef(
  (
    { id, number, title, status, desc, date, images, ...props },
    ref
  ) => {
    const dateFormatter = useDateFormatter();
    return (
      <button
        aria-label="support message card"
        {...props}
        ref={ref}
        className="block border border-border rounded-5 p-6 cursor-pointer hover:bg-secondary hover:border-hover"
      >
        <div className="flex items-center justify-between pb-1 w-full">
          <BodySm className="text-primary">#{number}</BodySm>
          <Badge intent={status === "pending" ? "orangeSoft" : "primarySoft"}>
            <span className="!text-12 material-symbols-outlined filled-icon">
              {status === "pending" ? "update" : "check_circle"}
            </span>{" "}
            {getStatusTitle(status)}
          </Badge>
        </div>
        <BodyLg className="text-left font-medium">{title}</BodyLg>
        <BodyMd className="my-3 text-default-secondary font-normal text-left line-clamp-3">
          {desc}
        </BodyMd>
        {images.length > 0 && (
          <div className="flex pb-3 gap-x-2">
            {images.map((image) => (
              <Image
                alt="support message images"
                key={image}
                className="rounded-2 w-11 h-11 object-contain"
                src={image}
                width={44}
                height={44}
              />
            ))}
          </div>
        )}
        <ul className="flex items-center gap-1">
          <li>
            <BodyXs className="text-default-tertiary">
              {dateFormatter(new Date(date))}
            </BodyXs>
          </li>
          <li>
            <span className="block w-1 h-1 rounded-full bg-surface-active"></span>
          </li>
          <li>
            <BodyXs className="text-default-tertiary">
              {new Date(date).toLocaleString("en-US", {
                hour: "numeric",
                minute: "numeric",
                hour12: true,
              })}
            </BodyXs>
          </li>
        </ul>
      </button>
    );
  }
);

SupportMessageDialog.displayName = "SupportMessageDialog";

function getStatusTitle(status) {
  const statusTitle = status === "solved" ? "Closed" : "Open";
  return statusTitle;
}
export { SupportMessageDialog, getStatusTitle };
