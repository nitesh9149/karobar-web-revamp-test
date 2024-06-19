import { IncomeExpenseTransactions } from "@/components/income-expense/income-expense-transactions";
import { IncomeExpenseDetailOverview } from "@/components/income-expense/income-expense-detail-overview";
import { IncomeLayoutWrapper } from "@/layouts/income";

export default function IncomeDetailPage() {
  return (
    <>
      <section className="p-6 bg-background">
        <IncomeExpenseDetailOverview type="income" />
        <IncomeExpenseTransactions type="income" />
      </section>
    </>
  );
}

IncomeLayoutWrapper(IncomeDetailPage);
