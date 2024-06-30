import { AddEditReminderDialog } from "@/components/business-tools/reminders/add-edit-reminder-dialog";
import { Filter } from "@/components/business-tools/reminders/filter";
import { RemindersTable } from "@/components/business-tools/reminders/reminders-table";
import { EmptyResultState } from "@/components/empty-result-state";
import {
  Empty,
  EmptyDescription,
  EmptyHeader,
  EmptyTitle,
} from "@/components/ui/empty-state";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useReminders } from "@/query-mutations/business-tools";
import { formatBackendDate } from "@/utils";
import { useDebounce } from "@uidotdev/usehooks";
import { NextSeo } from "next-seo";
import Image from "next/image";
import { useState } from "react";

export default function RemindersPage() {
  const [currentTab, setCurrentTab] = useState("upcoming");
  const [searchTerm, setSearchTerm] = useState("");
  const [period, setPeriod] = useState("once");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);

  const { data, isLoading, fetchNextPage, isFetching, isFetchingNextPage } =
    useReminders({
      page_size: 15,
      search: debouncedSearchValue,
      frequency: period,
      start_date: selectedDate.from ? selectedDate.from.toISOString() : "",
      end_date: selectedDate.to ? selectedDate.to.toISOString() : "",
      completed: currentTab == "completed",
    });

  function onTabChange(value) {
    setCurrentTab(value);
    setSearchTerm("");
    setPeriod("once");
    setSelectedDate({
      from: undefined,
      range: undefined,
    });
  }
  const reminderList = data?.pages.flatMap((page) => page.results);

  const isInitialFetchUpcoming =
    !isLoading &&
    !reminderList.length &&
    currentTab === "upcoming" &&
    !debouncedSearchValue &&
    period === "once" &&
    !selectedDate.from &&
    !selectedDate.to;

  const isInitialFetchCompleted =
    !isLoading &&
    !reminderList.length &&
    currentTab === "completed" &&
    !debouncedSearchValue &&
    period === "once" &&
    !selectedDate.from &&
    !selectedDate.to;
  return (
    <>
      <NextSeo title="Reminders" />
      <Page>
        <header className="flex flex-wrap items-center justify-between gap-3">
          <PageHeader
            back
            title={`Reminders ${
              data?.pages[0]?.count > 0 ? "(" + data?.pages[0]?.count + ")" : ""
            }`}
          />
          <PageActions className="w-full sm:w-fit ml-0 sm:ml-auto">
            <AddEditReminderDialog />
          </PageActions>
        </header>
        <div className="mt-6">
          <Tabs value={currentTab} onValueChange={onTabChange}>
            <TabsList aria-label="Reminders Tab">
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
            <div className="mt-6">
              <TabsContent value="upcoming">
                {!isInitialFetchUpcoming ? (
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
                      {reminderList?.length || isLoading ? (
                        <RemindersTable
                          remindersList={reminderList}
                          isLoading={isLoading}
                          isFetching={isFetching}
                          fetchNextPage={fetchNextPage}
                          isFetchingNextPage={isFetchingNextPage}
                          remindersCount={data?.pages[0]?.count}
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
                      title="No any Upcoming Reminders."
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
                      {reminderList?.length || isLoading ? (
                        <RemindersTable
                          remindersList={reminderList}
                          isLoading={isLoading}
                          isFetching={isFetching}
                          fetchNextPage={fetchNextPage}
                          isFetchingNextPage={isFetchingNextPage}
                          remindersCount={data?.pages[0]?.count}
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
                      title="No any Completed Reminders."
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
          <EmptyTitle>No Reminders Found</EmptyTitle>
          <EmptyDescription>
            Please try again with different keywords or create new reminder.
          </EmptyDescription>
        </EmptyHeader>
      </Empty>
    </div>
  );
}

DashboardLayoutWrapper(RemindersPage);
