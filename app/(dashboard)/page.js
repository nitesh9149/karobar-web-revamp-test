"use client";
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
import { useAuth } from "@/context/auth";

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
  const { auth } = useAuth();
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
      <p>{JSON.stringify(auth.userInfo.businesses)}</p>
    </Page>
  );
}
