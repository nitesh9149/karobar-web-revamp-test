import React from "react";
import { HeaderSidebarLayout } from "@/components/header-sidebar-layout";
import { cookies } from "next/headers";
import { SIDEBAR_KEY } from "@/data/constants";
import { parseBoolean } from "@/utils";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({ children }) {
  const cookieStore = cookies();
  const sidebarInitialValue = parseBoolean(cookieStore.get(SIDEBAR_KEY)?.value);

  return (
    <div className="flex h-full">
      <HeaderSidebarLayout sidebarInitialValue={sidebarInitialValue}>
        <main className="min-w-0 min-h-0 scrollbar-thin  flex-grow  overflow-y-auto">
          {children}
        </main>
      </HeaderSidebarLayout>
    </div>
  );
}
