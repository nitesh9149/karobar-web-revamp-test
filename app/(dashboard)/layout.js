import React from "react";
import HeaderSidebarLayout from "@/components/header-sidebar-layout";

export const metadata = {
  title: "Dashboard",
};

export default function DashboardLayout({ children }) {
  return (
    <div className="flex h-full">
      <HeaderSidebarLayout>
        <main className="min-w-0 min-h-0 flex-grow scrollbar-medium overflow-y-auto bg-neutral-1">
          {children}
        </main>
      </HeaderSidebarLayout>
    </div>
  );
}
