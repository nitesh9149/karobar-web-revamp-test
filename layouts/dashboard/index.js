import { useCallback, useEffect, useState } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { BusinessProvider, useBusiness } from "@/context/business";
import { ShowFallbackUntilUserStateIsPopulated } from "@/components/fallback-until-user-loads";
import { SIDEBAR_KEY } from "@/data/constants";
import { parseBoolean } from "@/utils";
import { collectHref, getSettingLinks } from "../settings/sidebar";
import { useRouter } from "next/router";
import { PreferencesProvider } from "@/context/preference";

function DashboardLayout({ children }) {
  return (
    <ShowFallbackUntilUserStateIsPopulated>
      <PreferencesProvider>
        <BusinessProvider>
          <HeaderAndSidebar>{children}</HeaderAndSidebar>
        </BusinessProvider>
      </PreferencesProvider>
    </ShowFallbackUntilUserStateIsPopulated>
  );
}

function HeaderAndSidebar({ children }) {
  const router = useRouter();
  const { business } = useBusiness();
  const [isSidebarOpen, setIsSidebarOpen] = useState(() => {
    const settingHrefs = collectHref(
      getSettingLinks(business.business.profileType)
    );
    if (settingHrefs.includes(router.asPath)) return false;
    return parseBoolean(localStorage.getItem(SIDEBAR_KEY)) ?? true;
  });

  /*
  this state updater function should be memoized
  otherwise, the keypress event will  be added
  and removed, every time component renders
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
          {children}
        </main>
      </div>
    </div>
  );
}

function DashboardLayoutWrapper(component) {
  component.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;
}

export { DashboardLayout, DashboardLayoutWrapper };
