"use client";

import { useCallback, useEffect, useState } from "react";
import { MobileAndDesktopSidebar } from "./mobile-desktop-sidebar";
import { Header } from "./header";
import { SIDEBAR_KEY } from "@/lib/constants";

/*
This component was only made for sharing state between sidebar and header
*/
export default function HeaderSidebarLayout({ children }) {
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

  useEffect(() => {
    document.cookie = `${SIDEBAR_KEY}=${isSidebarOpen}`;
  }, [isSidebarOpen]);

  return (
    <>
      <MobileAndDesktopSidebar
        isOpen={isSidebarOpen}
        closeSidebar={closeSidebar}
        handleToggleSidebar={handleToggleSidebar}
      />
      <div className="min-h-0 min-w-0 flex flex-col h-full flex-grow">
        <Header
          isOpen={isSidebarOpen}
          handleToggleSidebar={handleToggleSidebar}
        />
        {children}
      </div>
    </>
  );
}
