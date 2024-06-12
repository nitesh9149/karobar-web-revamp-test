import { ExpenseTransactions } from "@/components/expenses/expense-transactions";
import { ExpensesLayoutWrapper } from "@/layouts/expense";
import { ExpenseDetailOverview } from "@/components/expenses/expense-detail-overview";

export default function ExpenseDetailPage() {
  
  return (
    <>
      <section className="p-6 bg-background">
        <ExpenseDetailOverview type="expense" />
        <ExpenseTransactions type="expense" />
      </section>
    </>
  );
}



ExpensesLayoutWrapper(ExpenseDetailPage);
