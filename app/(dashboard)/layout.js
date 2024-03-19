import React from "react";
import HeaderSidebarLayout from "@/components/header-sidebar-layout";
import { ProtectedRoute } from "@/components/protected-route";

export const metadata = {
  title: "Dashboard",
};

export default function DashboardLayout({ children }) {
  return (
    <ProtectedRoute>
      <div className="flex h-full">
        <HeaderSidebarLayout>
          <main className="min-w-0 min-h-0 scrollbar-thin  flex-grow  overflow-y-auto">
            {children}
          </main>
        </HeaderSidebarLayout>
      </div>
    </ProtectedRoute>
  );
}
