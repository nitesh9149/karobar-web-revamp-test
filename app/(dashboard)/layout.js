import React from "react";
import { HeaderSidebarLayout } from "@/components/header-sidebar-layout";
import { BusinessProvider } from "@/context/business";
import { getBusinessList } from "@/services/business";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({ children }) {
  const businesses = await getBusinessList();
  return (
    <BusinessProvider businesses={businesses}>
      <div className="flex h-full">
        <HeaderSidebarLayout businesses={businesses}>
          <main className="min-w-0 min-h-0 scrollbar-thin  flex-grow  overflow-y-auto">
            {children}
          </main>
        </HeaderSidebarLayout>
      </div>
    </BusinessProvider>
  );
}
