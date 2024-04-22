import { useCallback, useState } from "react";
import { Sidebar } from "./sidebar";
import { Header } from "./header";
import { BusinessProvider } from "@/context/business";
import { ShowFallbackUntilUserStateIsPopulated } from "@/components/fallback-until-user-loads";

function DashboardLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);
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

  return (
    <ShowFallbackUntilUserStateIsPopulated>
      <BusinessProvider>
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
      </BusinessProvider>
    </ShowFallbackUntilUserStateIsPopulated>
  );
}

function DashboardLayoutWrapper(component) {
  component.getLayout = (page) => <DashboardLayout>{page}</DashboardLayout>;
}

export { DashboardLayout, DashboardLayoutWrapper };
