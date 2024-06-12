import { BrowseExpenses } from "@/components/expenses/browse-expenses";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayout } from "./protected";

function IncomeLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
        <BrowseExpenses type="income" />
      </div>
      <div className="overflow-y-auto scrollbar-thin min-w-0 min-h-0 flex-1">
        {children}
      </div>
    </div>
  );
}

function IncomeLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>
        <IncomeLayout>{page}</IncomeLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { IncomeLayoutWrapper };
