import { ExpenseTransactions } from "@/components/expenses/expense-transactions";
import { ExpenseDetailOverview } from "@/components/expenses/expense-detail-overview";
import { IncomeLayoutWrapper } from "@/layouts/income";

export default function IncomeDetailPage() {
  return (
    <>
      <section className="p-6 bg-background">
        <ExpenseDetailOverview type="income" />
        <ExpenseTransactions type="income" />
      </section>
    </>
  );
}

IncomeLayoutWrapper(IncomeDetailPage);
