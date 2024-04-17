"use client";

import { useAuth } from "@/context/auth";
import { BusinessProvider } from "@/context/business";
import { useEffect, useRef } from "react";

export default function AuthenticatedLayout({ children }) {
  const onlyResetUseronUnmountCleanup = useRef(false);
  const { user, isUserLoading, setUser } = useAuth();

  useEffect(() => {
    return () => {
      if (onlyResetUseronUnmountCleanup.current) {
        setUser(null);
      }
      onlyResetUseronUnmountCleanup.current = true;
    };
  }, [setUser]);

  if (!user && isUserLoading)
    return (
      <div className="fixed inset-0 flex items-center justify-center">
        <div className="text-36">loading...</div>
      </div>
    );

  return <BusinessProvider>{children}</BusinessProvider>;
}
