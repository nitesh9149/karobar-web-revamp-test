import * as React from "react";
import Image from "next/image";
import { Badge } from "@/components/ui/badge";
import { BodyLg, BodyMd, BodySm, BodyXs } from "@/components/ui/typography";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import { format } from "date-fns";
import { useTranslation } from "@/lib/next-i18next";

const SupportMessageCard = React.forwardRef(
  ({ id, number, title, status, desc, date, images, ...props }, ref) => {
    const { t } = useTranslation();
    const dateFormatter = useDateFormatter();
    const { timeFormat } = useUserStore(
      useShallow((state) => ({
        timeFormat: state.preferences.timeFormat,
      })),
    );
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
            {t(getStatusTitle(status))}
          </Badge>
        </div>
        <BodyLg className="text-left font-medium">{title}</BodyLg>
        <BodyMd className="my-3 text-default-secondary font-normal text-left line-clamp-3">
          {desc}
        </BodyMd>
        {images.length > 0 && (
          <div className="flex pb-3 gap-x-2">
            {images.map((image) => (
              <figure key={image} className="relative w-11 h-11">
                <Image
                  fill
                  alt="support message images"
                  className="rounded-2 object-contain"
                  src={image}
                />
              </figure>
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
              {format(new Date(date), timeFormat)}
            </BodyXs>
          </li>
        </ul>
      </button>
    );
  },
);

SupportMessageCard.displayName = "SupportMessageCard";

function getStatusTitle(status) {
  const statusTitle = status === "solved" ? "closed" : "open";
  return statusTitle;
}
export { SupportMessageCard, getStatusTitle };
