"use client";

import { Page } from "@/components/ui/page";
import { BodyLg, Heading2Xl } from "@/components/ui/typography";
import { PersonalCallOutCardSlider } from "@/components/dashboard/personal-call-out-card-slider";
import { useAuth } from "@/context/auth";

export default function DashboardPage() {
  const { user } = useAuth();
  return (
    <Page>
      <div className="mb-8 space-y-3">
        <Heading2Xl>Welcome {user.name} 👋</Heading2Xl>
        <BodyLg className="text-default-secondary font-normal">
          Here’s a guide to get started. As your business grows, you’ll get
          fresh tips and insights here.
        </BodyLg>
      </div>
      <PersonalCallOutCardSlider key={user.phoneNumber} />
    </Page>
  );
}
