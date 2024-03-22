"use client";
import { useAuth } from "@/context/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { UserLoading } from "./user-loading";

function ProtectedRoute({ children }) {
  const router = useRouter();
  const { isAuthenticated, auth } = useAuth();
  const authenticated = isAuthenticated();

  useEffect(() => {
    if (!authenticated && auth.status !== "pending") {
      router.push("/login");
    }
  }, [auth.status, authenticated, router]);

  return authenticated ? children : <UserLoading />;
}

export { ProtectedRoute };
