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

import { DateRangeFilter } from "@/components/date-range-filter";
import { Button } from "@/components/ui/button";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { useState } from "react";

export default function DemoPage() {
  const data1 = {
    income: 1000,
    expense: 2000,
  };

  // const chartData = [
  //   { cashflow: "Income", total: 20000, fill: "var(--primary-9)" },
  //   { cashflow: "Expense", total: 10000, fill: "var(--secondary-9)" },
  // ];

  // const data2 = [
  //   { cashflow: "Income", income: 20000, fill: "var(--primary-9)" },
  //   { cashflow: "Expense", expense: 10000, fill: "var(--secondary-9)" },
  // ];

  return (
    <Page>
      <ResponsiveContainer className="100%" height={300}>
        <BarChart data={data1}>
          <XAxis />
          <YAxis dataKey="expense" />
          <Bar dataKey="income" />
          <Bar dataKey="expense" />
        </BarChart>
      </ResponsiveContainer>
    </Page>
  );
}

DashboardLayoutWrapper(DemoPage);

// export default function DemoPage() {
//   const [value, setValue] = useState("");
//   const [popoverOpen, setPopoverOpen] = useState(false);
//   const [selectedDate, setSelectedDate] = useState({
//     from: undefined,
//     to: undefined,
//   });

//   console.log({ popoverOpen });

//   return (
//     <div>
//       <DateRangeFilter selected={selectedDate} onSelect={setSelectedDate} />

//       <Select
//         value={value}
//         onValueChange={(value) => {
//           setValue(value);
//           if (value === "custom") {
//             console.log("inside select onValueChange", value);
//             setPopoverOpen(true);
//           }
//         }}
//       >
//         <SelectTrigger>
//           <SelectValue placeholder="Select Date" />
//         </SelectTrigger>
//         <SelectContent>
//           <SelectItemWithItemText value="custom">Custom</SelectItemWithItemText>
//         </SelectContent>
//       </Select>

//       <Button onClick={() => setPopoverOpen(true)}>
//         Trigger updating state
//       </Button>

//       <Popover
//         modal
//         open={popoverOpen}
//         onOpenChange={(popoverOpen) => {
//           console.log("inside popover onOpenChange", popoverOpen);
//           setPopoverOpen(popoverOpen);
//         }}
//       >
//         <PopoverTrigger asChild>
//           <Button>Trigger Custom CAlendar</Button>
//         </PopoverTrigger>
//         <PopoverContent>
//           <p>
//             Lorem ipsum, dolor sit amet consectetur adipisicing elit. Explicabo
//             quas recusandae quos exercitationem magni, quis enim quam hic
//             deleniti voluptatibus quibusdam id laboriosam consequatur nam
//             accusantium? Molestias sunt nostrum officia.
//           </p>
//         </PopoverContent>
//       </Popover>
//     </div>
//   );
// }

// DashboardLayoutWrapper(DemoPage);
