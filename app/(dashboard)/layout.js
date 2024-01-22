import React from "react";
import { cookies } from "next/headers";
import HeaderSidebarLayout from "@/components/header-sidebar-layout";
import { parseBoolean } from "@/lib/utils";
import { SIDEBAR_KEY } from "@/lib/constants";

export const metadata = {
  title: "Dashboard",
};

export default function DashboardLayout({ children }) {
  // using cookies inside of a layout will make it a dynamic page
  const cookieStore = cookies();
  const parsedIsSidebarOpen = parseBoolean(cookieStore.get(SIDEBAR_KEY)?.value);

  const initialSidebarValue =
    typeof parsedIsSidebarOpen == "boolean" ? parsedIsSidebarOpen : true;

  return (
    <div className="flex min-h-full">
      <HeaderSidebarLayout initialSidebarValue={initialSidebarValue}>
        <main className="flex-grow p-6 bg-neutral-1 ">{children}</main>
      </HeaderSidebarLayout>
    </div>
  );
}
