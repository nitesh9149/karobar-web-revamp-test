import { DashboardLayoutWrapper } from "@/layouts/dashboard";
import React from "react";
import {
  Area,
  AreaChart,
  CartesianGrid,
  ResponsiveContainer,
  XAxis,
  YAxis,
} from "recharts";

export default function DemoPage() {
  return <section className="h-96"></section>;
}

DashboardLayoutWrapper(DemoPage);
