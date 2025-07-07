import { useDateRangeFilter } from "@/components/date-range-filter";
import { EmptyResultState } from "@/components/empty-result-state";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AddEditReminderDialog } from "@/features/reminders/components/add-edit-reminder-dialog";
import { Filter } from "@/features/reminders/components/filter";
import { RemindersTable } from "@/features/reminders/components/reminders-table";
import { useInfiniteRemindersList } from "@/features/reminders/queries-mutations";
import { useDebounce } from "@/hooks/use-debounce";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { formatDateToISOWithTime, isCurrentBusinessArchived } from "@/utils";
import { NextSeo } from "next-seo";
import Image from "next/image";
import { useState } from "react";

import { useTranslation } from "@/lib/next-i18next";

export default function RemindersPage() {
  const { t } = useTranslation();
  const [period, setPeriod] = useState("once");
  const [searchTerm, setSearchTerm] = useState("");
  const debouncedSearchValue = useDebounce(searchTerm);
  const [selectedDate, setSelectedDate] = useDateRangeFilter();

  const filters = {
    page_size: 15,
    search: debouncedSearchValue,
    frequency: period,
    start_date: formatDateToISOWithTime(selectedDate.from),
    end_date: formatDateToISOWithTime(selectedDate.to, false),
  };

  const upcomingInfiniteReminders = useInfiniteRemindersList({
    ...filters,
    completed: false,
  });

  const completedInfiniteReminders = useInfiniteRemindersList({
    ...filters,
    completed: true,
  });

  function onTabChange() {
    setSearchTerm("");
    setPeriod("once");
    setSelectedDate({ from: undefined, range: undefined });
  }

  const upcomingReminders = upcomingInfiniteReminders.data?.pages?.flatMap(
    (page) => page.results,
  );

  const completedReminders = completedInfiniteReminders.data?.pages?.flatMap(
    (page) => page.results,
  );

  const isInitialFetchUpcoming =
    !upcomingInfiniteReminders.isLoading &&
    !upcomingReminders.length &&
    !debouncedSearchValue &&
    period === "once" &&
    !selectedDate.from &&
    !selectedDate.to;

  const isInitialFetchCompleted =
    !completedInfiniteReminders.isLoading &&
    !completedReminders.length &&
    !debouncedSearchValue &&
    period === "once" &&
    !selectedDate.from &&
    !selectedDate.to;

  return (
    <>
      <NextSeo title="reminders" />
      <Page>
        <header className="flex flex-wrap items-center justify-between gap-3">
          <PageHeader back title="reminders" />
          {!isCurrentBusinessArchived() && (
            <PageActions className="w-full sm:w-fit ml-0 sm:ml-auto">
              <AddEditReminderDialog />
            </PageActions>
          )}
        </header>
        <div className="mt-6">
          <Tabs defaultValue="upcoming" onValueChange={onTabChange}>
            <TabsList aria-label="Reminders Tab">
              <TabsTrigger value="upcoming">
                {t("upcoming")} ({upcomingReminders?.length ?? 0})
              </TabsTrigger>
              <TabsTrigger value="completed">
                {t("completed")} ({completedReminders?.length ?? 0})
              </TabsTrigger>
            </TabsList>
            <div className="mt-6">
              <TabsContent value="upcoming">
                {!isInitialFetchUpcoming ? (
                  <>
                    <div className="space-y-4">
                      <Filter
                        period={period}
                        searchTerm={searchTerm}
                        selectedDate={selectedDate}
                        setPeriod={setPeriod}
                        setSearchTerm={setSearchTerm}
                        setSelectedDate={setSelectedDate}
                      />
                      {upcomingReminders?.length ||
                      upcomingInfiniteReminders.isLoading ? (
                        <RemindersTable
                          remindersList={upcomingReminders}
                          isLoading={upcomingInfiniteReminders.isLoading}
                          isFetching={upcomingInfiniteReminders.isFetching}
                          fetchNextPage={
                            upcomingInfiniteReminders.fetchNextPage
                          }
                          isFetchingNextPage={
                            upcomingInfiniteReminders.isFetchingNextPage
                          }
                          remindersCount={
                            upcomingInfiniteReminders.data?.pages[0]?.count
                          }
                        />
                      ) : (
                        <EmptyFilteredReminders />
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center text-center h-[70vh]">
                    <EmptyResultState
                      imageSrc="/img/reminder.png"
                      title="noAnyCompletedReminders"
                    />
                  </div>
                )}
              </TabsContent>
              <TabsContent value="completed">
                {!isInitialFetchCompleted ? (
                  <>
                    <div className="space-y-4">
                      <Filter
                        searchTerm={searchTerm}
                        setSearchTerm={setSearchTerm}
                        period={period}
                        setPeriod={setPeriod}
                        selectedDate={selectedDate}
                        setSelectedDate={setSelectedDate}
                      />
                      {completedReminders?.length ||
                      completedInfiniteReminders.isLoading ? (
                        <RemindersTable
                          remindersList={completedReminders}
                          isLoading={completedInfiniteReminders.isLoading}
                          isFetching={completedInfiniteReminders.isFetching}
                          fetchNextPage={
                            completedInfiniteReminders.fetchNextPage
                          }
                          isFetchingNextPage={
                            completedInfiniteReminders.isFetchingNextPage
                          }
                          remindersCount={
                            completedInfiniteReminders.data?.pages[0]?.count
                          }
                        />
                      ) : (
                        <EmptyFilteredReminders />
                      )}
                    </div>
                  </>
                ) : (
                  <div className="flex items-center justify-center text-center h-[70vh]">
                    <EmptyResultState
                      imageSrc="/img/reminder.png"
                      title="noAnyCompletedReminders"
                    />
                  </div>
                )}
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </Page>
    </>
  );
}

function EmptyFilteredReminders() {
  const { t } = useTranslation();
  return (
    <div className="h-full grid place-content-center pt-6">
      <Empty>
        <figure className="w-[226px] aspect-square  mx-auto relative">
          <Image
            fill
            className="object-cover"
            src="/img/no-result-variant.png"
            alt="Image for Empty List"
          />
        </figure>
        <EmptyHeader>
          <EmptyTitle>{t("noRemindersFound")}</EmptyTitle>
          <EmptyDescription>
            {t("trySearchingForOtherKeywords")}
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

DashboardLayoutWrapper(RemindersPage);
