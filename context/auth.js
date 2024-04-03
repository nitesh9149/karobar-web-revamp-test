"use client";
import { SessionProvider } from "next-auth/react";

function AuthProvider({ children, session }) {
  return (
    <SessionProvider session={session} refetchOnWindowFocus={false}>
      {children}
    </SessionProvider>
  );
}

export { AuthProvider };
