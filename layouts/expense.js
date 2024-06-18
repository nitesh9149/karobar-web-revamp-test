import { BrowseExpenses } from "@/components/expenses/browse-expenses";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayout } from "./protected";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "./browse-and-detail";

function ExpensesLayout({ children }) {
  return (
    <div className="h-full flex">
      <div className="min-h-0 flex flex-col bg-background border-r border-border min-w-0 basis-[420px] flex-shrink-0">
        <BrowseExpenses type="expense" />
      </div>
      <div className="overflow-y-auto scrollbar-thin min-w-0 min-h-0 flex-1">
        <ErrorBoundary>{children}</ErrorBoundary>
      </div>
    </div>
  );
}

function ExpensesLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>
        <ExpensesLayout>{page}</ExpensesLayout>
      </DashboardLayout>
    </ProtectedLayout>
  );
}

export { ExpensesLayoutWrapper };
