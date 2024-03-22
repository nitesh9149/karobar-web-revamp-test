import { Page } from "@/components/ui/page";
import { LogoutButton } from "@/components/logout-btn";
import { getCurrentUser } from "@/lib/session";
import { Suspense } from "react";
import { sleep } from "@/lib/utils";

export default function DashboardPage() {
  return (
    <Page className="flex flex-col gap-3">
      <Suspense fallback="loading...">
        <UserInfo />
      </Suspense>
      <LogoutButton />
    </Page>
  );
}

async function UserInfo() {
  const user = await getCurrentUser();
  console.log("userInfo", { user });
  return <p>{JSON.stringify(user)}</p>;
}
