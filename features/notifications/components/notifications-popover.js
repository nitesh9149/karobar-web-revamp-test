import { useState } from "react";
import { ChevronRight, CrossIcon, FilterIcon } from "@/components/icons";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuRadioGroup,
  DropdownMenuRadioItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { IconButton } from "@/components/ui/icon-button";
import {
  Popover,
  PopoverClose,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodyMd, BodySm, BodyXs, HeadingLg } from "@/components/ui/typography";
import Image from "next/image";
import { Button, ButtonLink } from "@/components/ui/button";
import { useInfiniteNotifications } from "../queries-mutations";
import { formatDistanceToNow } from "date-fns";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { Skeleton } from "@/components/ui/skeleton";

const NotificationsPopover = () => {
  const [open, setOpen] = useState(false);
  const [notificationType, setNotificationType] = useState(
    notificationsTypes[0].value
  );
  const { data, isFetchingNextPage, fetchNextPage, isFetching } =
    useInfiniteNotifications({
      params: {
        related: notificationType === "all" ? "" : notificationType,
      },
    });

  const notificationsCount = data?.pages?.[0]?.count ?? 0;
  const notifications = data?.pages.flatMap((page) => page.results);

  const [selectContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: notifications?.length,
      totalDbRowCount: notificationsCount,
    });
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <PopoverTrigger asChild>
          <TooltipTrigger asChild>
            <IconButton className="bg-transparent" intent="neutralSoft">
              {open ? <NotificationIcon /> : <NotificationUnreadIcon />}
            </IconButton>
          </TooltipTrigger>
        </PopoverTrigger>

        <TooltipContent title="Notifications" />
      </Tooltip>

      <PopoverContent
        align="start"
        sideOffset={30}
        collisionPadding={15}
        occupyAvailableHeight
        onScroll={fetchMoreOnBottomReached}
        ref={selectContainerRef}
        className="w-fit data-[state=closed]:!fade-out-100 data-[state=open]:!fade-in-100 data-[side=bottom]:!slide-in-from-top-0 data-[side=bottom]:!slide-in-from-right  data-[state=closed]:!slide-out-to-right data-[state=closed]:!zoom-out-100 data-[state=open]:!zoom-in-100 sm:w-[400px] bg-secondary overflow-y-auto scrollbar-none border border-border "
      >
        <header className="flex justify-between border-b-[1px] border-border pb-4 mb-2">
          <div className="flex items-center gap-3">
            <HeadingLg>Notifications</HeadingLg>
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <IconButton intent="ghost" size="2" label="Filter">
                  <FilterIcon />
                </IconButton>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="start">
                <DropdownMenuRadioGroup
                  value={notificationType}
                  onValueChange={setNotificationType}
                >
                  {notificationsTypes.map(({ label, value }) => (
                    <DropdownMenuRadioItem key={value} value={value}>
                      {label}
                    </DropdownMenuRadioItem>
                  ))}
                </DropdownMenuRadioGroup>
              </DropdownMenuContent>
            </DropdownMenu>
          </div>
          <PopoverClose asChild>
            <IconButton size="2" intent="ghost">
              <CrossIcon />
            </IconButton>
          </PopoverClose>
        </header>
        <div className="min-h-56 flex flex-col">
          {notifications?.map((card) => (
            <NotificationCard key={card.idx} card={card} />
          ))}
        </div>
        {isFetchingNextPage && <NotificationCardSkeleton />}
      </PopoverContent>
    </Popover>
  );
};
function NotificationIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="14"
      height="18"
      fill="currentColor"
      viewBox="0 0 14 18"
    >
      <path
        fill="currentColor"
        d="M1.167 14.833a.806.806 0 01-.594-.24.806.806 0 01-.24-.593c0-.236.08-.434.24-.594.16-.16.357-.24.594-.24H2V7.334a4.88 4.88 0 011.042-3.072A4.806 4.806 0 015.75 2.5v-.584c0-.347.121-.643.364-.886.244-.243.539-.364.886-.364s.642.121.885.364.365.539.365.886V2.5a4.807 4.807 0 012.708 1.76A4.88 4.88 0 0112 7.334v5.834h.833c.236 0 .434.08.594.24.16.16.24.357.24.593s-.08.434-.24.594a.806.806 0 01-.594.24H1.167zM7 17.333c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.176h3.334c0 .458-.164.85-.49 1.177-.326.326-.719.49-1.177.49zm-3.333-4.166h6.666V7.333a3.21 3.21 0 00-.979-2.354A3.21 3.21 0 007 4a3.21 3.21 0 00-2.354.98 3.21 3.21 0 00-.98 2.353v5.834z"
      ></path>
    </svg>
  );
}
function NotificationUnreadIcon() {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      fill="currentColor"
      viewBox="0 0 20 20"
    >
      <mask
        id="mask0_13844_8982"
        style={{ maskType: "alpha" }}
        width="24"
        height="24"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="currentColor" d="M0 0H24V24H0z"></path>
      </mask>
      <g mask="url(#mask0_13844_8982)">
        <path
          fill="currentColor"
          d="M10 18.333c-.458 0-.85-.163-1.177-.49a1.605 1.605 0 01-.49-1.176h3.334c0 .458-.163.85-.49 1.177-.326.326-.719.49-1.177.49zm-5.833-2.5a.806.806 0 01-.594-.24.806.806 0 01-.24-.593c0-.236.08-.434.24-.594.16-.16.358-.24.594-.24H5V8.334a4.88 4.88 0 011.042-3.072A4.806 4.806 0 018.75 3.5v-.584c0-.347.122-.643.365-.886s.538-.364.885-.364.642.121.886.364c.243.243.364.539.364.886v.27a3.84 3.84 0 00-.417 1.917 10.102 10.102 0 00-.406-.073 2.742 2.742 0 00-.427-.03 3.21 3.21 0 00-2.354.978 3.21 3.21 0 00-.98 2.354v5.834h6.667V8.813A4.17 4.17 0 0015 9.167v5h.833c.237 0 .434.08.594.24.16.16.24.357.24.593s-.08.434-.24.594a.806.806 0 01-.594.24H4.167zM15 7.5a2.41 2.41 0 01-1.77-.73A2.411 2.411 0 0112.5 5c0-.694.243-1.285.73-1.77A2.41 2.41 0 0115 2.5c.694 0 1.285.243 1.77.73A2.41 2.41 0 0117.5 5a2.41 2.41 0 01-.73 1.77A2.41 2.41 0 0115 7.5z"
        ></path>
      </g>
      <circle cx="15" cy="5" r="3" fill="#3AB98D"></circle>
    </svg>
  );
}
const notificationsTypes = [
  { label: "All Notifications", value: "all" },
  { label: "My Business", value: "business" },
  { label: "App Notices", value: "app" },
];

const NotificationCard = ({ card }) => {
  const {
    notification_type,
    title,
    body,
    image,
    link,
    web_redirect_url,
    object_idx,
    created_on,
  } = card;
  const timeAgo = formatDistanceToNow(new Date(created_on));
  return (
    <>
      {/* Ticket Response */}
      {notification_type === "ticket_response" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image fill src="/notificatiion-icons/ticket.png" alt="ticket" />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <BodySm>{body}</BodySm>
            {web_redirect_url && (
              <ButtonLink href={web_redirect_url} intent="outline" size="2">
                View Response
              </ButtonLink>
            )}
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* Offer */}
      {notification_type === "offer" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image fill src="/notificatiion-icons/info.png" alt="info" />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <BodySm>{body}</BodySm>
            <figure className="relative w-full h-[150px]">
              <Image fill src={image} className="object-cover" alt={title} />
            </figure>
            {link && (
              <ButtonLink href={link} target="_blank" intent="primary" size="2">
                Join Now
              </ButtonLink>
            )}
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* Info */}
      {notification_type === "info" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image fill src="/notificatiion-icons/info.png" alt="info" />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <BodySm>{body}</BodySm>
            <figure className="relative w-full h-[150px]">
              <Image fill src={image} className="object-cover" alt={title} />
            </figure>
            {link && (
              <ButtonLink
                href={link}
                target="_blank"
                intent="plain"
                iconEnd={ChevronRight}
                size="2"
              >
                View full details
              </ButtonLink>
            )}
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* Staff Joined */}
      {notification_type === "staff_joined" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image
              fill
              src="/notificatiion-icons/staff-joined.png"
              alt="staff joined"
            />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <BodySm>{body}</BodySm>
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* Staff Rejected */}
      {notification_type === "staff_rejected" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image
              fill
              src="/notificatiion-icons/staff-rejected.png"
              alt="staff joined"
            />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <BodySm>{body}</BodySm>
            <Button intent="outline" size="2">
              Send Invite Link Again
            </Button>
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* Reminders */}
      {notification_type === "payment_reminder" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image
              fill
              src="/notificatiion-icons/payment-reminder.png"
              alt="staff joined"
            />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <BodySm>{body}</BodySm>
            {web_redirect_url && (
              <ButtonLink
                href={`${web_redirect_url}/${object_idx || ""}`}
                intent="outline"
                size="2"
              >
                Send Reminder
              </ButtonLink>
            )}
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* New Video */}
      {notification_type === "new_video" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image
              fill
              src="/notificatiion-icons/new-video.png"
              alt="staff joined"
            />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <BodySm>{body}</BodySm>
            {link && (
              <ButtonLink link={link} intent="outline" size="2">
                Watch Video
              </ButtonLink>
            )}
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* feature */}
      {notification_type === "feature" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image fill src="/notificatiion-icons/feature.png" alt="Feature" />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <BodySm>{body}</BodySm>
            {web_redirect_url && (
              <ButtonLink link={web_redirect_url} intent="primary" size="2">
                Try Now
              </ButtonLink>
            )}
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* Feedback Response */}
      {notification_type === "feedback_response" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image fill src="/notificatiion-icons/feedback.png" alt="Feature" />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <BodySm>{body}</BodySm>
            {web_redirect_url && (
              <ButtonLink href={web_redirect_url} intent="primary" size="2">
                Try Now
              </ButtonLink>
            )}
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}
    </>
  );
};

const NotificationCardSkeleton = () => {
  return (
    <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
      <Skeleton className="w-12 h-12 flex-shrink-0 rounded-full" />
      <div className="space-y-2 w-full">
        <Skeleton className="w-4/5 h-3 rounded-5 mb-4" />
        <Skeleton className="w-full h-2.5 rounded-5" />
        <Skeleton className="w-full h-2.5 rounded-5" />
        <Skeleton className="w-28 h-9 rounded-3" />
      </div>
    </div>
  );
};
export { NotificationsPopover };
