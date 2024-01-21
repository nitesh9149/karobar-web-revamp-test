import React from "react";
import HeaderAndSidebar from "@/components/header-and-sidebar";

export default function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-full">
      <HeaderAndSidebar>
        <main className="flex-grow p-6 bg-neutral-1 ">{children}</main>;
      </HeaderAndSidebar>
    </div>
  );
}
