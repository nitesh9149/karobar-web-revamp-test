import { BrowseIncomeExpenses } from "@/components/income-expense/browse-income-expenses";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayout } from "./protected";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "./browse-and-detail";

function ExpensesLayout({ children }) {
  return (
    <BrowseAndDetailLayout>
      <BrowseView>
        <BrowseIncomeExpenses type="expense" />
      </BrowseView>
      <DetailView>{children}</DetailView>
    </BrowseAndDetailLayout>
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