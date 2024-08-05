import { Page } from "@/components/ui/page";
import { useState } from "react";

export default function DemoPage() {
  const [category, setCategory] = useState({ id: null, name: "" });
  return <Page></Page>;
}
