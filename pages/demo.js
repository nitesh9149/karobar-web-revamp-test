import { Page } from "@/components/ui/page";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useEffect, useState } from "react";

export default function DemoPage() {
  return (
    <Page>
      <button onClick={() => setId(undefined)}>reset</button>
      <div>
        <Select value={id} onValueChange={setId}>
          <SelectTrigger>
            <SelectValue placeholder="Number" />
          </SelectTrigger>
          <SelectContent>
            {data.map((id) => (
              <SelectItemWithItemText key={id} value={id}>
                {id}
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>
      </div>
    </Page>
  );
}
