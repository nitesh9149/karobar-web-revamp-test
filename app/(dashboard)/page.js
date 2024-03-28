"use client";
import { Button } from "@/components/ui/button";
import { Page } from "@/components/ui/page";
import { useBusiness } from "@/context/business";
import { signOut } from "next-auth/react";

export default function DashboardPage() {
  const { business } = useBusiness();
  return (
    <Page>
      <div className="flex flex-col space-y-4">
        <Button onClick={() => signOut()} intent="danger">
          Logout
        </Button>
        <p>
          <span>{business?.idx}</span> <span>{business?.name}</span>
        </p>
      </div>
    </Page>
  );
}
