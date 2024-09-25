import { Fragment, useCallback, useState } from "react";
import { CrossIcon, FilterIcon } from "@/components/icons";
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
import {
  useInfiniteNotifications,
  useNotificationsCount,
  useNotificationsMarkAsRead,
} from "../queries-mutations";
import { formatDistanceToNow } from "date-fns";
import { useFetchNextDataOnBottomReached } from "@/hooks/use-fetch-next-data-on-bottom-reached";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Dialog,
  DialogContentBasic,
  DialogContentBordered,
  DialogFooter,
  DialogTrigger,
} from "@/components/ui/dialog";
import {
  InviteLink,
  InviteLinkDialogContent,
} from "@/features/staffs/components/invite-link-dialog";
import { AddEditReminderForm } from "@/features/reminders/components/add-edit-reminder-form";
import { useStaffDetail } from "@/features/staffs/queries-mutations";
import { IFrameWithFallback } from "@/components/iframe";
import { getYoutubeIdFromEmbedLink } from "@/utils";
import {
  SupportImageDialog,
  SupportMessageContent,
} from "@/features/support/components/support-message-dialog";
import { useTicketsDetail } from "@/features/support/queries-mutations";
import { useKeyPress } from "@/hooks/use-key-press";

const NotificationsPopover = () => {
  const [open, setOpen] = useState(false);
  const [isHidePopover, setIsHidePopover] = useState(false);

  const [notificationType, setNotificationType] = useState(
    notificationsTypes[0].value
  );

  const { data, isFetchingNextPage, fetchNextPage, isFetching } =
    useInfiniteNotifications({
      params: {
        related: notificationType === "all" ? "" : notificationType,
      },
    });

  const { data: notificatiionCount } = useNotificationsCount();

  const { mutate } = useNotificationsMarkAsRead();

  const notificationsCount = data?.pages?.[0]?.count ?? 0;
  const notifications = data?.pages.flatMap((page) => page.results);

  const [selectContainerRef, fetchMoreOnBottomReached] =
    useFetchNextDataOnBottomReached({
      fetchNextPage,
      isFetching,
      totalFetchedCount: notifications?.length,
      totalDbRowCount: notificationsCount,
    });

  function hidePopover(event) {
    setIsHidePopover(event);
  }
  function closePopover() {
    setOpen(false);
  }
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <Tooltip>
        <PopoverTrigger asChild>
          <TooltipTrigger asChild>
            <IconButton
              onClick={() => {
                if (notificatiionCount?.total) {
                  mutate();
                }
              }}
              className="bg-transparent"
              intent="neutralSoft"
            >
              {notificatiionCount?.total > 0 ? (
                <NotificationUnreadIcon />
              ) : (
                <NotificationIcon />
              )}
            </IconButton>
          </TooltipTrigger>
        </PopoverTrigger>

        <TooltipContent title="Notifications" />
      </Tooltip>

      <PopoverContent
        align="start"
        hidden={isHidePopover}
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
            <NotificationCard
              key={card.idx}
              card={card}
              hidePopover={hidePopover}
              closePopover={closePopover}
            />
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
      <circle cx="15" cy="5" r="3" fill="#E54666"></circle>
    </svg>
  );
}
const notificationsTypes = [
  { label: "All Notifications", value: "all" },
  { label: "My Business", value: "business" },
  { label: "App Notices", value: "app" },
];

const NotificationCard = ({ card, hidePopover, closePopover }) => {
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
  // const [addEditReminderModalOpen, setAddEditReminderModalOpen] =
  //   useState(false);
  return (
    <>
      {/* Ticket Response */}
      {notification_type === "ticket_response" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image fill src="/notificatiion-icons/ticket.png" alt={title} />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <ReadMoreParagraph body={body} />
            <NotificationSupportMessageDialog
              onOpenChange={(event) => {
                hidePopover(event);
              }}
              ticketIdx={object_idx}
            />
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
            <ReadMoreParagraph body={body} />
            {image && (
              <figure className="relative w-full h-[150px]">
                <Image fill src={image} className="object-cover" alt={title} />
              </figure>
            )}
            {/* <InfoOrOfferDialog
              onOpenChange={(event) => {
                hidePopover(event);
              }}
              image={image}
            >
              <Button intent="primary" size="2">
                Join Now
              </Button>
            </InfoOrOfferDialog> */}
            {link && (
              <ButtonLink href={link} target="_blank" intent="primary" size="2">
                Open Link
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
            <Image fill src="/notificatiion-icons/info.png" alt={title} />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <ReadMoreParagraph body={body} />
            {image && (
              <figure className="relative w-full h-[150px]">
                <Image fill src={image} className="object-cover" alt={title} />
              </figure>
            )}
            {/* <InfoOrOfferDialog
              onOpenChange={(event) => {
                hidePopover(event);
              }}
              image={image}
            >
              <Button intent="plain" size="2" iconEnd={ChevronRight}>
                View full details
              </Button>
            </InfoOrOfferDialog> */}
            {link && (
              <ButtonLink href={link} target="_blank" size="2">
                Open Link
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
              alt={title}
            />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <ReadMoreParagraph body={body} />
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
              alt={title}
            />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <ReadMoreParagraph body={body} />
            <Dialog
              onOpenChange={(event) => {
                hidePopover(event);
              }}
            >
              <DialogTrigger asChild>
                <Button size="2" intent="outline">
                  Send Invite Link Again
                </Button>
              </DialogTrigger>
              <DialogContentBasic title={" "} className="max-w-[500px]">
                <StaffRejectedDialogContent
                  notificationType={notification_type}
                  idx={object_idx}
                />
              </DialogContentBasic>
            </Dialog>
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
              alt={title}
            />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <ReadMoreParagraph body={body} />
            {/* <Dialog
              open={addEditReminderModalOpen}
              onOpenChange={(event) => {
                setAddEditReminderModalOpen(event);
                hidePopover(event);
              }}
            >
              <DialogTrigger asChild>
                <Button size="2" intent="outline">
                  Send Reminder
                </Button>
              </DialogTrigger>
              <DialogContentBordered
                className="max-w-[600px]"
                title="Add New Reminder"
              >
                <AddEditReminderForm
                  editMode={false}
                  reminderDetail={{ title: body, type: "payment" }}
                  onSaveReminder={() => {
                    setAddEditReminderModalOpen(false);
                    hidePopover(false);
                  }}
                />
              </DialogContentBordered>
            </Dialog> */}
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* New Video */}
      {notification_type === "new_video" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image fill src="/notificatiion-icons/new-video.png" alt={title} />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <ReadMoreParagraph body={body} />
            {link && (
              <Dialog
                onOpenChange={(event) => {
                  hidePopover(event);
                }}
              >
                <DialogTrigger asChild>
                  <Button size="2">Watch Video</Button>
                </DialogTrigger>

                <DialogContentBasic
                  title={" "}
                  className="video-play-dialog max-w-[1080px] min-h-[604px] bg-transparent border-none shadow-0"
                >
                  <IFrameWithFallback
                    linkEmbed={
                      "https://www.youtube.com/embed/" +
                      getYoutubeIdFromEmbedLink(link)
                    }
                    title={title}
                  />
                </DialogContentBasic>
              </Dialog>
            )}
            <BodyXs>{timeAgo} ago</BodyXs>
          </div>
        </div>
      )}

      {/* feature */}
      {notification_type === "feature" && (
        <div className="flex gap-3 border-b border-soft py-4 last:border-b-0">
          <figure className="relative w-12 h-12 flex-shrink-0">
            <Image fill src="/notificatiion-icons/feature.png" alt={title} />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <ReadMoreParagraph body={body} />
            {web_redirect_url && (
              <ButtonLink
                href={web_redirect_url}
                onClick={() => {
                  closePopover();
                }}
                intent="primary"
                size="2"
              >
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
            <Image fill src="/notificatiion-icons/feedback.png" alt={title} />
          </figure>
          <div className="space-y-3">
            <BodyMd className="font-medium">{title}</BodyMd>
            <ReadMoreParagraph body={body} />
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

function InfoOrOfferDialog({ onOpenChange, image, children }) {
  return (
    <Dialog onOpenChange={onOpenChange}>
      <DialogTrigger asChild>{children}</DialogTrigger>
      <DialogContentBasic
        title={
          "Buy Subscription from Khalti & Win Pulsar NS160 and Other Various Prizes."
        }
        description={"July 20, 2023"}
        className="max-w-[700px] max-h-[calc(100vh-40px)] overflow-y-auto scrollbar-thin"
      >
        <div className="flex flex-col gap-4 pt-4">
          {image && (
            <figure className="relative w-full h-[400px]">
              <Image
                fill
                src={image}
                className="object-cover rounded-4"
                alt={"offer"}
              />
            </figure>
          )}
          <BodyMd className="text-default-secondary">
            Embark on a transformative journey with our Mastery Subscription and
            unlock your true potential. Dive into a curated collection of online
            courses taught by world-class experts in various fields. Whether
            you&apos;re looking to master a new skill, boost your career, or
            explore a passion project, our subscription offers unlimited access
            to knowledge and growth. Embrace the power of learning and embark on
            your path to mastery today! Embark on a transformative journey with
            our Mastery Subscription and unlock your true potential. Dive into a
            curated collection of online courses taught by world-class experts
            in various fields. Whether you&apos;re looking to master a new
            skill, boost your career, or explore a passion project, our
            subscription offers unlimited access to knowledge and growth.
            Embrace the power of learning and embark on your path to mastery
            today!
          </BodyMd>
        </div>
        <DialogFooter className="justify-start">
          <Button intent="primary">Primary Button</Button>
          <Button intent="outline">Secondary Button</Button>
        </DialogFooter>
      </DialogContentBasic>
    </Dialog>
  );
}

function StaffRejectedDialogContent({ idx }) {
  // const { data: staffDetail } = useStaffDetail(idx);
  return <InviteLink name={"Nitesh"} link={`https://karobar.link/abcd`} />;
}

function ReadMoreParagraph({ body }) {
  const [showReadMore, setShowReadMore] = useState(
    body.length > 200 ? true : false
  );
  const truncateText = body.slice(0, 200);

  function handleReadMore() {
    setShowReadMore(false);
  }
  return (
    <div>
      <BodySm className="whitespace-pre-line">
        {showReadMore ? `${truncateText} ...` : body}
      </BodySm>

      {showReadMore && (
        <Button
          onClick={handleReadMore}
          intent="plain"
          size="2"
          className="p-0 h-auto"
        >
          Read More
        </Button>
      )}
    </div>
  );
}

function NotificationSupportMessageDialog({ onOpenChange, ticketIdx }) {
  const [supportMessageModalOpen, setSupportMessageModalOpen] = useState(false);
  return (
    <Fragment>
      <Dialog
        open={supportMessageModalOpen}
        onOpenChange={(value) => {
          setSupportMessageModalOpen(value);
          onOpenChange(value);
        }}
      >
        <DialogTrigger asChild>
          <Button intent="outline" size="2">
            View Support Ticket
          </Button>
        </DialogTrigger>
        <SupportMessageDialogContent
          ticketIdx={ticketIdx}
          setSupportMessageModalOpen={setSupportMessageModalOpen}
        />
      </Dialog>
    </Fragment>
  );
}

function SupportMessageDialogContent({
  ticketIdx,
  setSupportMessageModalOpen,
}) {
  const [isImageModalOpen, setImageModalOpen] = useState(false);
  let [index, setIndex] = useState(0);
  const handleKeyPress = useCallback(
    (event) => {
      if (isImageModalOpen) {
        if (event.key == "ArrowLeft") {
          setIndex((prevIndex) => prevIndex - 1);
        }
        if (event.key == "ArrowRight") {
          setIndex((prevIndex) => prevIndex + 1);
        }
      }
    },

    [isImageModalOpen]
  );

  useKeyPress("keydown", handleKeyPress);

  const { data: ticketDetail } = useTicketsDetail(ticketIdx, {
    enabled: ticketIdx ? true : false,
  });
  
  let images = [];
  if (ticketDetail?.image_1) {
    images.push(ticketDetail.image_1);
  }
  if (ticketDetail?.image_2) {
    images.push(ticketDetail.image_2);
  }
  if (ticketDetail?.image_3) {
    images.push(ticketDetail.image_3);
  }

  const openImageDialog = () => {
    setSupportMessageModalOpen(false);
    setImageModalOpen(true);
  };

  const closeImageDialog = () => {
    setImageModalOpen(false);
    setSupportMessageModalOpen(true);
  };

  if (images.length && index === images.length) {
    setIndex(0);
  } else if (images.length && index < 0) {
    setIndex(images.length - 1);
  }

  return (
    <Fragment>
      <DialogContentBasic
        title={`${ticketDetail?.subject_title} - #${ticketDetail?.number}`}
        description={ticketDetail?.message}
        className="max-w-[500px] items-start max-h-screen overflow-y-auto scrollbar-none"
      >
        <SupportMessageContent
          images={images}
          status={ticketDetail?.status}
          date={ticketDetail?.created_on}
          solvedDate={ticketDetail?.modified_on}
          remarks={ticketDetail?.remarks}
          setIndex={setIndex}
          openImageDialog={openImageDialog}
        />
      </DialogContentBasic>
      <SupportImageDialog
        isImageModalOpen={isImageModalOpen}
        closeImageDialog={closeImageDialog}
        images={images}
        index={index}
      />
    </Fragment>
  );
}
export { NotificationsPopover };
