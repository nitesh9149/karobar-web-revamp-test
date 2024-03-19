"use client";
import { AUTH_STATUS, useAuth } from "@/context/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function Unprotected({ children }) {
  const router = useRouter();
  const { isAuthenticated, auth } = useAuth();
  const authenticated = isAuthenticated();

  useEffect(() => {
    if (authenticated && auth.status === AUTH_STATUS.SUCCESS) {
      router.push("/");
    }
  }, [auth.status, authenticated, router]);

  // return authenticated ? children : null;
  // When the user isn't authenticated and in pending state it should show the loading spinner
  // Whe the user is authenticated and is in success state then it should show the loading spinner
  // when the user authentication fail's and is in idle state then it should show the children (Actual UI!)
  return (auth.status === AUTH_STATUS.PENDING && !authenticated) ||
    (authenticated && auth.status === AUTH_STATUS.SUCCESS) ? (
    <div className="flex items-center justify-center h-full">
      <h1 className="text-32 animate-spin text-primary">loading...</h1>
    </div>
  ) : (
    children
  );
}

export { Unprotected };
