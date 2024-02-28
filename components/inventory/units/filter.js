"use client";
import { SearchInput } from "@/components/ui/input";
import { useState } from "react";

export function Filter() {
  const [searchTerm, setSearchTerm] = useState("");
  return (
    <div className="mt-8">
      <div className="w-full md:max-w-[326px]">
        <SearchInput
          size="slim"
          value={searchTerm}
          onValueChange={setSearchTerm}
          placeholder="Search unit..."
        />
      </div>
    </div>
  );
}
