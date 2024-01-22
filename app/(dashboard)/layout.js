import React from "react";
import HeaderSidebarLayout from "@/components/header-sidebar-layout";

export default function DashboardLayout({ children }) {
  return (
    <div className="flex min-h-full">
      <HeaderSidebarLayout>
        <main className="flex-grow p-6 bg-neutral-1 ">{children}</main>
      </HeaderSidebarLayout>
    </div>
  );
}
