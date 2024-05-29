import { Page } from "@/components/ui/page";
import {
  Select,
  SelectContent,
  SelectItemWithItemText,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import React, { useState } from "react";

export default function DemoPage() {
  const [id, setId] = useState(undefined);
  return (
    <Page>
      <button onClick={() => setId(undefined)}>reset</button>

      <div>
        <Select
          value={id}
          onValueChange={(value) => {
            console.log({ value, id });
            if (value === id) {
              setId(undefined);
            }
            setId(value);
          }}
        >
          <SelectTrigger>
            <SelectValue placeholder="Number" />
          </SelectTrigger>
          <SelectContent>
            {[...Array(100).keys()].map((id) => (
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
