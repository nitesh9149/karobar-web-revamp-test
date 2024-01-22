"use client";
import { useCallback, useEffect, useState } from "react";
import Sidebar from "./sidebar";
import Header from "./header";

/*
This component was only made for sharing state between sidebar and header
*/

export default function HeaderSidebarLayout({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  const handleToggleSidebar = useCallback(() => {
    setIsSidebarOpen((prev) => !prev);
  }, []);

  return (
    <>
      <Sidebar
        isOpen={isSidebarOpen}
        handleToggleSidebar={handleToggleSidebar}
      />
      <div className="flex flex-col flex-grow">
        <Header
          isOpen={isSidebarOpen}
          handleToggleSidebar={handleToggleSidebar}
        />
        {children}
      </div>
    </>
  );
}
