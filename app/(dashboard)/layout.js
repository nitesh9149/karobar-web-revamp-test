import React from "react";
import { HeaderSidebarLayout } from "@/components/header-sidebar-layout";
import { BusinessProvider } from "@/context/business";
import { getBusinessList } from "@/services/business";
import { AuthProvider } from "@/context/auth";
import { getServerSession } from "@/lib/session";
import { cookies } from "next/headers";
import { SIDEBAR_KEY } from "@/data/constants";
import { parseBoolean } from "@/utils";

export const metadata = {
  title: "Dashboard",
};

export default async function DashboardLayout({ children }) {
  const cookieStore = cookies();
  const sidebarInitialValue = parseBoolean(cookieStore.get(SIDEBAR_KEY)?.value);
  const sessionPromise = getServerSession();
  const businessesPromise = getBusinessList();
  const [session, businesses] = await Promise.all([
    sessionPromise,
    businessesPromise,
  ]);
  console.log({ session, businesses });
  return (
    <AuthProvider session={session}>
      <BusinessProvider businesses={businesses}>
        <div className="flex h-full">
          <HeaderSidebarLayout
            sidebarInitialValue={sidebarInitialValue}
            businesses={businesses}
          >
            <main className="min-w-0 min-h-0 scrollbar-thin  flex-grow  overflow-y-auto">
              {children}
            </main>
          </HeaderSidebarLayout>
        </div>
      </BusinessProvider>
    </AuthProvider>
  );
}
