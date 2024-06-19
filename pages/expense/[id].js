import { IncomeExpenseTransactions } from "@/components/income-expense/income-expense-transactions";
import { ExpensesLayoutWrapper } from "@/layouts/expense";
import { IncomeExpenseDetailOverview } from "@/components/income-expense/income-expense-detail-overview";

export default function ExpenseDetailPage() {
  return (
    <>
      <section className="p-6 bg-background">
        <IncomeExpenseDetailOverview type="expense" />
        <IncomeExpenseTransactions type="expense" />
      </section>
    </>
  );
}

ExpensesLayoutWrapper(ExpenseDetailPage);
