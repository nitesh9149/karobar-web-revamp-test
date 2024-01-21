"use client";
import { useState } from "react";
import Sidebar from "./sidebar";
import Header from "./header";

export default function HeaderAndSidebar({ children }) {
  const [isSidebarOpen, setIsSidebarOpen] = useState(true);

  function handleToggleSidebar() {
    setIsSidebarOpen(!isSidebarOpen);
  }

  return (
    <>
      <Sidebar
        isOpen={isSidebarOpen}
        handleToggleSidebar={handleToggleSidebar}
      />
      <div className="flex flex-col flex-grow">
        <Header handleToggleSidebar={handleToggleSidebar} />
        {children}
      </div>
    </>
  );
}
