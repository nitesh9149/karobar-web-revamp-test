"use client";

import { Page } from "@/components/ui/page";
import { BodyLg, Heading2Xl } from "@/components/ui/typography";
import { useBusiness } from "@/context/business";
import { useSession } from "next-auth/react";

export default function DashboardPage() {
  const { data: session } = useSession();
  const { business } = useBusiness();
  console.log({ session });

  return (
    <Page>
      <div className="mb-8 space-y-3">
        <Heading2Xl>Welcome {session?.user?.name} 👋</Heading2Xl>
        <BodyLg className="text-default-secondary font-normal">
          Here’s a guide to get started. As your business grows, you’ll get
          fresh tips and insights here.
        </BodyLg>
      </div>
      {/* <PersonalCallOutCardSlider /> */}
      <div className="mt-4 flex flex-col space-y-4">
        <p>
          <span>{business?.idx}</span> <span>{business?.name}</span>
        </p>
      </div>
    </Page>
  );
}
