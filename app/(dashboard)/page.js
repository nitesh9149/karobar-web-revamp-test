"use client";

import { Button } from "@/components/ui/button";
import { Page } from "@/components/ui/page";
import {
  Select,
  SelectValue,
  SelectTrigger,
  SelectContent,
  SelectItem,
  SelectItemText,
  SelectItemWithItemText,
  SelectJustifyBetween,
} from "@/components/ui/select";
import { signOut, useSession } from "next-auth/react";
import { useRouter } from "next/navigation";
import { useEffect } from "react";

const genderOptions = [
  {
    label: "Male",
    value: "male",
  },
  {
    label: "Female",
    value: "female",
  },
];

const genderOptionsWithSymbol = [
  {
    label: "Male",
    value: "male",
    symbol: "M",
  },
  {
    label: "Female",
    value: "female",
    symbol: "F",
  },
];

export default function DashboardPage() {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (!session) {
      router.push("/login");
    }
  }, [router, session]);
  return (
    <Page className="flex flex-col gap-3">
      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Gender" />
        </SelectTrigger>
        <SelectContent sameAsTriggerWidth>
          {genderOptions.map(({ label, value }) => (
            <SelectItemWithItemText value={value} key={value}>
              {label}
            </SelectItemWithItemText>
          ))}
        </SelectContent>
      </Select>

      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Gender" />
        </SelectTrigger>
        <SelectContent sameAsTriggerWidth>
          {genderOptionsWithSymbol.map(({ label, value, symbol }) => (
            <SelectItem value={value} key={value}>
              <SelectJustifyBetween>
                <SelectItemText>{label}</SelectItemText>
                <span>({symbol})</span>
              </SelectJustifyBetween>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>

      <Select>
        <SelectTrigger>
          <SelectValue placeholder="Gender" />
        </SelectTrigger>
        <SelectContent sameAsTriggerWidth>
          {genderOptionsWithSymbol.map(({ label, value, symbol }) => (
            <SelectItem value={value} key={value}>
              <SelectItemText>
                <span>{label}</span>
                <span className="ml-0.5">({symbol})</span>
              </SelectItemText>
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
      <Button intent="danger" onClick={() => signOut()}>
        Logout
      </Button>
      {JSON.stringify(session)}
    </Page>
  );
}
