import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { useBusiness } from "@/context/business";
import { SIDEBAR_KEY } from "@/data/constants";
import { parseBoolean } from "@/utils";
import { collectAllHrefs, getSettingLinks } from "../settings/sidebar";
import { useRouter } from "next/router";
import { ProtectedLayout } from "../protected";
import { ErrorBoundary } from "@/components/error-boundary";
import { FeatureSettingProvider } from "@/context/feature-setting";

function DashboardLayout({ children }) {
  return <HeaderAndSidebar>{children}</HeaderAndSidebar>;
}

function HeaderAndSidebar({ children }) {
  const router = useRouter();
  const { business, featureSetting } = useBusiness();

  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    const settingHrefs = collectAllHrefs(
      getSettingLinks(business.business.profileType)
    );
    if (settingHrefs.includes(router.asPath)) return false;
    return parseBoolean(localStorage.getItem(SIDEBAR_KEY)) ?? true;
  });

  /*
  this state updater function should be memoized
  otherwise, the keypress event will  be added
  and removed, every time component re-renders
  */
  const handleToggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  const closeSidebar = useCallback(() => {
    setIsSidebarOpen(false);
  }, []);

  useEffect(() => {
    localStorage.setItem(SIDEBAR_KEY, isSidebarOpen);
  }, [isSidebarOpen]);

  return (
    <div className="flex h-full">
      <Sidebar
        isOpen={isSidebarOpen}
        closeSidebar={closeSidebar}
        handleToggleSidebar={handleToggleSidebar}
      />
      <div className="min-h-0 min-w-0 flex flex-col h-full flex-grow">
        <Header
          isOpen={isSidebarOpen}
          handleToggleSidebar={handleToggleSidebar}
        />

        <main className="min-w-0 min-h-0 scrollbar-thin  flex-grow  overflow-y-auto">
          <ErrorBoundary>
            {/* Just render everything from scratch. If business Id get's changed */}
            <FeatureSettingProvider
              key={business.business.idx}
              featureSetting={featureSetting}
            >
              {children}
            </FeatureSettingProvider>
          </ErrorBoundary>
        </main>
      </div>
    </div>
  );
}

function DashboardLayoutWrapper(component) {
  component.getLayout = (page) => (
    <ProtectedLayout>
      <DashboardLayout>{page}</DashboardLayout>
    </ProtectedLayout>
  );
}

export { DashboardLayout, DashboardLayoutWrapper };
