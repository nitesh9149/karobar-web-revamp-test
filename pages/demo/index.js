import { Page } from "@/components/ui/page";
import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  Pie,
  PieChart,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from "recharts";

export default function DemoPage() {
  const chartData = [
    { cashflow: "Income", total: 20000, fill: "var(--primary-9)" },
    { cashflow: "Expense", total: 10000, fill: "var(--secondary-9)" },
  ];

  const data2 = [
    { cashflow: "Income", income: 20000, fill: "var(--primary-9)" },
    { cashflow: "Expense", expense: 10000, fill: "var(--secondary-9)" },
  ];

  return (
    <Page>
      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={data2}>
            <CartesianGrid />
            <XAxis dataKey="cashflow" />
            <YAxis />
            <Legend />
            <Bar dataKey="income" />
            <Bar dataKey="expense" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <BarChart data={chartData}>
            <CartesianGrid />
            <XAxis dataKey="cashflow" />
            <YAxis dataKey="total" />
            <Legend />
            <Bar dataKey="total" />
          </BarChart>
        </ResponsiveContainer>
      </div>

      <div className="h-96">
        <ResponsiveContainer width="100%" height="100%">
          <PieChart data={chartData}>
            <Legend />
            <Tooltip />
            <Pie
              data={chartData}
              dataKey="total"
              nameKey="cashflow"
              cx="50%"
              cy="50%"
              outerRadius={100}
              fill="#8884d8"
            />
          </PieChart>
        </ResponsiveContainer>
      </div>
    </Page>
  );
}

DashboardLayoutWrapper(DemoPage);
