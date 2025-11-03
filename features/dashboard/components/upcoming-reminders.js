import { useState } from "react";
import { ChevronRight, PlusIcon } from "@/components/icons";
import { Button, ButtonLink } from "@/components/ui/button";
import {
  Dialog,
  DialogTrigger,
  DialogContentBordered,
} from "@/components/ui/dialog";
import { IconButton } from "@/components/ui/icon-button";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import { BodyMd, BodySm, HeadingMd } from "@/components/ui/typography";
import { AddEditReminderForm } from "@/features/reminders/components/add-edit-reminder-form";
import { useInfiniteRemindersList } from "@/features/reminders/queries-mutations";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Empty,
  EmptyDescription,
  EmptyFooter,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import {
  DashboardCard,
  DashboardContent,
  DashboardHeader,
} from "./dashboard-card";
import { useTranslation } from "@/lib/next-i18next";
import { isCurrentBusinessArchived } from "@/utils";

const REMINDERS_TYPE_ICON_MAPPINGS = {
  task: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="20"
      height="20"
      fill="none"
      viewBox="0 0 20 20"
    >
      <path
        fill="currentColor"
        d="M10.002 20a9.738 9.738 0 01-3.9-.788 10.099 10.099 0 01-3.175-2.137c-.9-.9-1.613-1.958-2.138-3.175A9.738 9.738 0 01.002 10c0-1.383.262-2.683.787-3.9a10.099 10.099 0 012.138-3.175c.9-.9 1.958-1.612 3.175-2.137a9.738 9.738 0 013.9-.788c.8 0 1.579.092 2.337.275.758.183 1.488.45 2.188.8.25.133.412.333.487.6a.84.84 0 01-.137.75 1.113 1.113 0 01-.663.45 1.157 1.157 0 01-.812-.1 8.35 8.35 0 00-1.663-.575 7.668 7.668 0 00-1.737-.2c-2.217 0-4.105.78-5.663 2.338C2.781 5.896 2.002 7.783 2.002 10s.779 4.104 2.337 5.662C5.897 17.221 7.785 18 10.002 18c2.216 0 4.104-.78 5.662-2.338 1.558-1.558 2.338-3.445 2.338-5.662a5.85 5.85 0 00-.05-.775 1.33 1.33 0 01.162-.813c.142-.258.354-.429.638-.512a.906.906 0 01.75.075.766.766 0 01.4.6 10.012 10.012 0 01.1 1.425 9.738 9.738 0 01-.788 3.9 10.098 10.098 0 01-2.137 3.175c-.9.9-1.959 1.613-3.175 2.137a9.738 9.738 0 01-3.9.788zm-1.4-8.2l9.3-9.325a.977.977 0 01.687-.288.93.93 0 01.713.288.948.948 0 01.275.7.948.948 0 01-.275.7l-10 10.025c-.2.2-.434.3-.7.3a.96.96 0 01-.7-.3l-2.85-2.85a.948.948 0 01-.275-.7c0-.283.091-.517.275-.7a.948.948 0 01.7-.275c.283 0 .516.092.7.275l2.15 2.15z"
      ></path>
    </svg>
  ),
  event: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
      className="text-icon-active"
    >
      <mask
        id="mask0_12088_8142"
        style={{ maskType: "alpha" }}
        width="24"
        height="24"
        x="0"
        y="0"
        maskUnits="userSpaceOnUse"
      >
        <path fill="#D9D9D9" d="M0 0H24V24H0z"></path>
      </mask>
      <g mask="url(#mask0_12088_8142)">
        <path
          fill="currentColor"
          d="M10.952 15.816l3.677-3.677a.75.75 0 01.537-.228.732.732 0 01.547.228.743.743 0 01.233.542.744.744 0 01-.233.542l-4.129 4.129a.867.867 0 01-.632.271.867.867 0 01-.633-.271L8.29 15.323a.75.75 0 01-.228-.537.732.732 0 01.228-.547.743.743 0 01.542-.233c.207 0 .387.078.543.233l1.577 1.576zM5.309 21.5c-.505 0-.932-.175-1.282-.525a1.745 1.745 0 01-.525-1.283V6.308c0-.505.175-.933.525-1.283.35-.35.777-.525 1.282-.525h1.385V3.154c0-.22.073-.402.22-.55a.745.745 0 01.55-.22c.218 0 .401.074.548.22.147.148.22.33.22.55V4.5h7.577V3.135c0-.213.072-.391.216-.535a.726.726 0 01.534-.215c.213 0 .391.072.535.215a.726.726 0 01.215.535V4.5h1.385c.505 0 .933.175 1.283.525.35.35.524.778.524 1.283v13.384c0 .506-.175.933-.524 1.283-.35.35-.778.525-1.283.525H5.309zm0-1.5h13.385a.294.294 0 00.211-.096.294.294 0 00.097-.212v-9.384h-14v9.384c0 .077.032.148.096.212a.294.294 0 00.211.096z"
        ></path>
      </g>
    </svg>
  ),
  payment: (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width="24"
      height="24"
      fill="none"
      viewBox="0 0 24 24"
      className="text-icon-active"
    >
      <path
        fill="currentColor"
        d="M14 13a2.893 2.893 0 01-2.125-.875A2.893 2.893 0 0111 10c0-.833.292-1.542.875-2.125A2.893 2.893 0 0114 7c.833 0 1.542.292 2.125.875S17 9.167 17 10s-.292 1.542-.875 2.125A2.893 2.893 0 0114 13zm-7 3c-.55 0-1.02-.196-1.412-.588A1.926 1.926 0 015 14V6c0-.55.196-1.02.588-1.412A1.926 1.926 0 017 4h14c.55 0 1.02.196 1.413.588.391.391.587.862.587 1.412v8c0 .55-.196 1.02-.587 1.412A1.926 1.926 0 0121 16H7zm2-2h10c0-.55.196-1.02.587-1.412A1.926 1.926 0 0121 12V8c-.55 0-1.02-.196-1.413-.588A1.926 1.926 0 0119 6H9c0 .55-.196 1.02-.588 1.412A1.926 1.926 0 017 8v4c.55 0 1.02.196 1.412.588.392.391.588.862.588 1.412zm10 6H3c-.55 0-1.02-.196-1.413-.587A1.926 1.926 0 011 18V8c0-.283.096-.52.288-.713A.968.968 0 012 7c.283 0 .52.096.712.287.192.192.288.43.288.713v10h16c.283 0 .52.096.712.288.192.191.288.429.288.712s-.096.52-.288.712A.968.968 0 0119 20z"
      ></path>
    </svg>
  ),
};

function UpcomingReminders() {
  const { t } = useTranslation();
  const dateFormatter = useDateFormatter();
  const { data, isLoading } = useInfiniteRemindersList({ completed: false });

  const totalRemindersCount = data?.pages?.[0]?.count ?? 0;
  const reminders = data?.pages?.flatMap((page) => page.results) ?? [];
  const hasReminders = reminders.length > 0;

  if (isCurrentBusinessArchived() && !hasReminders) return null;

  return (
    <DashboardCard>
      <DashboardHeader>
        <HeadingMd>
          {t("upcomingReminders")} ({totalRemindersCount})
        </HeadingMd>
        {hasReminders && !isCurrentBusinessArchived() ? (
          <AddReminderDialog>
            <Tooltip>
              <DialogTrigger asChild>
                <TooltipTrigger asChild>
                  <IconButton intent="neutralOutline">
                    <PlusIcon />
                  </IconButton>
                </TooltipTrigger>
              </DialogTrigger>
              <TooltipContent title="addNewReminder" />
            </Tooltip>
          </AddReminderDialog>
        ) : null}
      </DashboardHeader>

      <DashboardContent>
        <ul className="max-h-[485px] overflow-y-auto scrollbar-none grid grid-cols-1">
          {isLoading ? (
            <UpcomingRemindersSkeleton />
          ) : hasReminders ? (
            reminders.map((reminder) => (
              <li key={reminder.idx} className="first:pt-0 flex py-4 gap-x-2">
                <div className="flex items-center text-icon-active justify-center flex-shrink-0 w-12 h-12 rounded-full bg-surface">
                  {REMINDERS_TYPE_ICON_MAPPINGS[reminder.type]}
                </div>
                <div className="space-y-1 flex-grow">
                  <BodyMd>{reminder.type_title}</BodyMd>
                  <BodySm className="line-clamp-2">{reminder.title}</BodySm>
                </div>

                <BodySm className="flex-shrink-0">
                  {dateFormatter(new Date(reminder.datetime))}
                </BodySm>
              </li>
            ))
          ) : (
            <UpcomingRemindersEmptyState />
          )}
        </ul>

        {hasReminders ? (
          <div className="py-4">
            <ButtonLink
              intent="plain"
              className="px-0 py-0"
              iconEnd={ChevronRight}
              href="/business-tools/reminders"
            >
              {t("viewAllReminders")}
            </ButtonLink>
          </div>
        ) : null}
      </DashboardContent>
    </DashboardCard>
  );
}

function AddReminderDialog({ children }) {
  const [open, setOpen] = useState(false);
  return (
    <Dialog open={open} onOpenChange={setOpen}>
      {children}
      <DialogContentBordered title="addNewReminder" className="max-w-[600px]">
        <AddEditReminderForm onSaveReminder={() => setOpen(false)} />
      </DialogContentBordered>
    </Dialog>
  );
}

function UpcomingRemindersEmptyState() {
  const { t } = useTranslation();
  return (
    <Empty className="py-10">
      <EmptyHeader>
        <EmptyTitle className="text-16">
          {t("reminderNotCreatedYet")}
        </EmptyTitle>
        <EmptyDescription>{t("reminderNotCreatedDesc")}</EmptyDescription>
      </EmptyHeader>
      <EmptyFooter>
        <AddReminderDialog>
          <DialogTrigger asChild>
            <Button size="2" intent="neutralAccent" iconStart={PlusIcon}>
              {t("addNewReminder")}
            </Button>
          </DialogTrigger>
        </AddReminderDialog>
      </EmptyFooter>
    </Empty>
  );
}

const UpcomingRemindersSkeleton = () =>
  [...Array(10).keys()].map((idx) => (
    <li key={idx}>
      <div className="flex py-6 gap-x-2">
        <div className="size-12 rounded-full bg-surface flex-shrink-0" />
        <div className="space-y-1 flex-grow">
          <Skeleton className="h-2.5 rounded-5 w-1/2" />
          <Skeleton className="h-3 rounded-5" />
        </div>
      </div>
    </li>
  ));

export { UpcomingReminders };
