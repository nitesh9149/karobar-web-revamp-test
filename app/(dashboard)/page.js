"use client";

import { PersonalCallOutCardSlider } from "@/components/dashboard/personal-call-out-card-slider";
import { Button } from "@/components/ui/button";
import { Page } from "@/components/ui/page";
import { BodyLg, Heading2Xl } from "@/components/ui/typography";
import { useBusiness } from "@/context/business";
import { signOut } from "next-auth/react";

export default function DashboardPage() {
  const { business } = useBusiness();
  return (
    <Page>
      <div className="mb-8 space-y-3">
        <Heading2Xl>Welcome Ram 👋</Heading2Xl>
        <BodyLg className="text-default-secondary font-normal">
          Here’s a guide to get started. As your business grows, you’ll get
          fresh tips and insights here.
        </BodyLg>
      </div>
      <PersonalCallOutCardSlider />
      <div className="mt-4 flex flex-col space-y-4">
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
