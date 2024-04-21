import { BrowseExpenses } from "@/components/expenses/browse-expenses";
import { DashboardLayout } from "./dashboard";

function ExpensesLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
        <BrowseExpenses />
      </div>
      <div className="overflow-y-auto scrollbar-thin min-w-0 min-h-0 flex-1">
        {children}
      </div>
    </div>
  );
}

function ExpensesLayoutWrapper(component) {
  component.getLayout = (page) => (
    <DashboardLayout>
      <ExpensesLayout>{page}</ExpensesLayout>
    </DashboardLayout>
  );
}

export { ExpensesLayoutWrapper };
