import { BrowseIncomeExpenses } from "@/components/income-expense/browse-income-expenses";
import { DashboardLayout } from "./dashboard";
import { ProtectedLayout } from "./protected";
import {
  BrowseAndDetailLayout,
  BrowseView,
  DetailView,
} from "./browse-and-detail";

function IncomeLayout({ children }) {
  return (
    <BrowseAndDetailLayout>
      <BrowseView>
        <BrowseIncomeExpenses type="income" />
      </BrowseView>
      <DetailView>{children}</DetailView>
    </BrowseAndDetailLayout>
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
