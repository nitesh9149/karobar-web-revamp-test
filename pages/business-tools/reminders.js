import { AddNewReminderDialog } from "@/components/business-tools/reminders/add-new-reminder-dialog";
import { Filter } from "@/components/business-tools/reminders/filter";
import { RemindersTable } from "@/components/business-tools/reminders/reminders-table";
import { EmptyResultState } from "@/components/empty-result-state";
import { Page, PageActions, PageHeader } from "@/components/ui/page";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import { useReminders } from "@/query-mutations/business-tools";

export default function RemindersPage() {
  const { data } = useReminders();
  console.log("reminders", data);
  return (
    <Page>
      <header className="flex flex-wrap items-center justify-between gap-3">
        <PageHeader back title="Reminders (10)" />
        <PageActions className="w-full sm:w-fit ml-0 sm:ml-auto">
          <AddNewReminderDialog />
        </PageActions>
      </header>
      <div className="mt-6">
        <Tabs defaultValue="upcoming">
          <TabsList aria-label="Reminders Tab">
            <TabsTrigger value="upcoming">Upcoming</TabsTrigger>
            <TabsTrigger value="completed">Completed</TabsTrigger>
          </TabsList>
          <div className="mt-6">
            <TabsContent value="upcoming">
              <Filter />
              <RemindersTable />
            </TabsContent>
            <TabsContent value="completed">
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
  );
}

DashboardLayoutWrapper(RemindersPage);
