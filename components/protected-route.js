"use client";
import { useAuth } from "@/context/auth";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

function ProtectedRoute({ children }) {
  const router = useRouter();
  const { isAuthenticated, auth } = useAuth();
  const authenticated = isAuthenticated();

  useEffect(() => {
    if (!authenticated && auth.status !== "pending") {
      router.push("/login");
    }
  }, [auth.status, authenticated, router]);

  return authenticated ? (
    children
  ) : (
    <div className="h-full grid place-content-center">
      <h1 className="animate-spin text-32 text-primary">
        here goes the actual loader
      </h1>
    </div>
  );
}

export { ProtectedRoute };
