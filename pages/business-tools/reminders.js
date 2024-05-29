import { AddNewReminderDialog } from "@/components/business-tools/reminders/add-new-reminder-dialog";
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
import { formatBackendDate, formatDate } from "@/utils";
import { useDebounce } from "@uidotdev/usehooks";
import { NextSeo } from "next-seo";
import Image from "next/image";
import { useState } from "react";

export default function RemindersPage() {
  const [currentTab, setCurrentTab] = useState("upcoming");
  const [searchTerm, setSearchTerm] = useState("");
  const [period, setPeriod] = useState("");
  const [selectedDate, setSelectedDate] = useState({
    from: undefined,
    range: undefined,
  });
  const debouncedSearchValue = useDebounce(searchTerm);
  const { data, isLoading, hasNextPage, fetchNextPage } = useReminders({
    page_size: 10,
    search: debouncedSearchValue,
    frequency: period,
    start_date: formatBackendDate(selectedDate.from),
    end_date: formatBackendDate(selectedDate.to),
    completed: currentTab == "completed",
  });
  const reminderList = data?.pages.flatMap((page) => page.results);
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
            <AddNewReminderDialog />
          </PageActions>
        </header>
        <div className="mt-6">
          <Tabs value={currentTab} onValueChange={setCurrentTab}>
            <TabsList aria-label="Reminders Tab">
              <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
              <TabsTrigger value="completed">Completed</TabsTrigger>
            </TabsList>
            <div className="mt-6">
              <TabsContent value="upcoming">
                {reminderList?.length || isLoading || searchTerm ? (
                  <>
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
                        hasNextPage={hasNextPage}
                        fetchNextPage={fetchNextPage}
                      />
                    ) : (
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
                              No results for {searchTerm}. Please try again with
                              different keywords.
                            </EmptyDescription>
                          </EmptyHeader>
                        </Empty>
                      </div>
                    )}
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
                {/* {reminderList?.length || isLoading || searchTerm ? (
                  <>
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
                        hasNextPage={hasNextPage}
                        fetchNextPage={fetchNextPage}
                      />
                    ) : (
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
                              No results for {searchTerm}. Please try again with
                              different keywords.
                            </EmptyDescription>
                          </EmptyHeader>
                        </Empty>
                      </div>
                    )}
                  </>
                ) : (
                  <div className="flex items-center justify-center text-center h-[70vh]">
                    <EmptyResultState
                      imageSrc="/img/reminder.png"
                      title="No any Completed Reminders."
                    />
                  </div>
                )} */}
                <div className="flex items-center justify-center text-center h-[70vh]">
                  <EmptyResultState
                    imageSrc="/img/reminder.png"
                    title="No any Completed Reminders."
                  />
                </div>
              </TabsContent>
            </div>
          </Tabs>
        </div>
      </Page>
    </>
  );
}

DashboardLayoutWrapper(RemindersPage);
