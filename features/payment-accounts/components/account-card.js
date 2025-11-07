import React, { forwardRef } from "react";
import { cn } from "@/utils";
import { BodyMd } from "@/components/ui/typography";
import { BrowseCard } from "@/components/browse-card";
import { useRouter } from "next/router";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { Skeleton } from "@/components/ui/skeleton";
import { usePrivacyMode } from "@/hooks/use-privacy-mode";

const ACCOUNT_TYPE_ICON_OBJ = {
  cash: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
    >
      <path
        d="M4 26.6666C3.26667 26.6666 2.63889 26.4055 2.11667 25.8833C1.59444 25.361 1.33333 24.7333 1.33333 23.9999V9.33325H4V23.9999H26.6667V26.6666H4ZM9.33333 21.3333C8.6 21.3333 7.97222 21.0721 7.45 20.5499C6.92778 20.0277 6.66667 19.3999 6.66667 18.6666V7.99992C6.66667 7.26659 6.92778 6.63881 7.45 6.11659C7.97222 5.59436 8.6 5.33325 9.33333 5.33325H28C28.7333 5.33325 29.3611 5.59436 29.8833 6.11659C30.4056 6.63881 30.6667 7.26659 30.6667 7.99992V18.6666C30.6667 19.3999 30.4056 20.0277 29.8833 20.5499C29.3611 21.0721 28.7333 21.3333 28 21.3333H9.33333ZM12 18.6666C12 17.9333 11.7389 17.3055 11.2167 16.7833C10.6944 16.261 10.0667 15.9999 9.33333 15.9999V18.6666H12ZM25.3333 18.6666H28V15.9999C27.2667 15.9999 26.6389 16.261 26.1167 16.7833C25.5944 17.3055 25.3333 17.9333 25.3333 18.6666ZM18.6667 17.3333C19.7778 17.3333 20.7222 16.9444 21.5 16.1666C22.2778 15.3888 22.6667 14.4444 22.6667 13.3333C22.6667 12.2221 22.2778 11.2777 21.5 10.4999C20.7222 9.72214 19.7778 9.33325 18.6667 9.33325C17.5556 9.33325 16.6111 9.72214 15.8333 10.4999C15.0556 11.2777 14.6667 12.2221 14.6667 13.3333C14.6667 14.4444 15.0556 15.3888 15.8333 16.1666C16.6111 16.9444 17.5556 17.3333 18.6667 17.3333ZM9.33333 10.6666C10.0667 10.6666 10.6944 10.4055 11.2167 9.88325C11.7389 9.36103 12 8.73325 12 7.99992H9.33333V10.6666ZM28 10.6666V7.99992H25.3333C25.3333 8.73325 25.5944 9.36103 26.1167 9.88325C26.6389 10.4055 27.2667 10.6666 28 10.6666Z"
        fill="#3AB98D"
      />
    </svg>
  ),
  bank: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
    >
      <path
        d="M6.66667 22.6666V13.3333H9.33333V22.6666H6.66667ZM14.6667 22.6666V13.3333H17.3333V22.6666H14.6667ZM2.66667 27.9999V25.3333H29.3333V27.9999H2.66667ZM22.6667 22.6666V13.3333H25.3333V22.6666H22.6667ZM2.66667 10.6666V7.99992L16 1.33325L29.3333 7.99992V10.6666H2.66667Z"
        fill="#0091FF"
      />
    </svg>
  ),
  wallet: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="32"
      height="32"
      viewBox="0 0 32 32"
      fill="none"
    >
      <path
        d="M6.66667 28C5.93333 28 5.30556 27.7389 4.78333 27.2167C4.26111 26.6944 4 26.0667 4 25.3333V6.66667C4 5.93333 4.26111 5.30556 4.78333 4.78333C5.30556 4.26111 5.93333 4 6.66667 4H25.3333C26.0667 4 26.6944 4.26111 27.2167 4.78333C27.7389 5.30556 28 5.93333 28 6.66667H17.3333C15.7556 6.66667 14.4722 7.16111 13.4833 8.15C12.4944 9.13889 12 10.4222 12 12V20C12 21.5778 12.4944 22.8611 13.4833 23.85C14.4722 24.8389 15.7556 25.3333 17.3333 25.3333H28C28 26.0667 27.7389 26.6944 27.2167 27.2167C26.6944 27.7389 26.0667 28 25.3333 28H6.66667ZM17.3333 22.6667C16.6 22.6667 15.9722 22.4056 15.45 21.8833C14.9278 21.3611 14.6667 20.7333 14.6667 20V12C14.6667 11.2667 14.9278 10.6389 15.45 10.1167C15.9722 9.59444 16.6 9.33333 17.3333 9.33333H26.6667C27.4 9.33333 28.0278 9.59444 28.55 10.1167C29.0722 10.6389 29.3333 11.2667 29.3333 12V20C29.3333 20.7333 29.0722 21.3611 28.55 21.8833C28.0278 22.4056 27.4 22.6667 26.6667 22.6667H17.3333ZM21.3333 18C21.9111 18 22.3889 17.8111 22.7667 17.4333C23.1444 17.0556 23.3333 16.5778 23.3333 16C23.3333 15.4222 23.1444 14.9444 22.7667 14.5667C22.3889 14.1889 21.9111 14 21.3333 14C20.7556 14 20.2778 14.1889 19.9 14.5667C19.5222 14.9444 19.3333 15.4222 19.3333 16C19.3333 16.5778 19.5222 17.0556 19.9 17.4333C20.2778 17.8111 20.7556 18 21.3333 18Z"
        fill="#E54666"
      />
    </svg>
  ),
};

function AccountCardSkeleton({ row = 5 }) {
  return [...Array(row).keys()].map((id) => (
    <div key={id} className="py-4 px-6">
      <div className="flex gap-3">
        <Skeleton className="rounded-3 w-12 h-12" />
        <div className="flex flex-col flex-grow gap-2.5">
          <Skeleton className="h-2.5 rounded-5 w-1/2" />
          <Skeleton className="h-2.5 rounded-5" />
          <Skeleton className="h-2.5 rounded-5" />
        </div>
      </div>
    </div>
  ));
}

const AccountCard = forwardRef(function (
  { id, type, title, balance, ...props },
  ref,
) {
  const router = useRouter();
  const privacyMode = usePrivacyMode();
  const active = router.query.id === id;
  const currencyFormatter = useCurrencyPositionFormatter({ privacyMode });

  return (
    <div ref={ref} className="flex flex-col" {...props}>
      <BrowseCard active={active} href={`/manage-account/${id}`}>
        <div className="flex gap-3 items-center flex-grow">
          <span aria-hidden className="flex-shrink-0">
            {ACCOUNT_TYPE_ICON_OBJ[type]}
          </span>
          <BodyMd
            className={cn(
              "line-clamp-2 break-words",
              active ? "font-semibold" : "font-medium",
            )}
          >
            {title}
          </BodyMd>
          <BodyMd
            className={cn(
              "ml-auto flex-shrink-0",
              active ? "font-medium" : "font-normal",
              balance < 0 ? "text-secondary-hover" : "text-primary-hover",
              balance === 0 && "text-default",
            )}
          >
            {currencyFormatter(Math.abs(balance))}
          </BodyMd>
        </div>
      </BrowseCard>
    </div>
  );
});

AccountCard.displayName = "AccountCard";

export { AccountCard, ACCOUNT_TYPE_ICON_OBJ, AccountCardSkeleton };
