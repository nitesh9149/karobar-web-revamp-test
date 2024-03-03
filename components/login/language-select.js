"use client";

import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";

export function LanguageSelect() {
  return (
    <Select>
      <SelectTrigger className="bg-secondary">
        <SelectValue placeholder="Language" />
      </SelectTrigger>
      <SelectContent>
        <SelectItem value="nepali">
          <div className="flex gap-2">
            <figure className="w-4 h-4 relative">
              <Image alt="Nepal Flag" fill src={"/img/flags/flag-nepal.png"} />
            </figure>
            Nepali
          </div>
        </SelectItem>
      </SelectContent>
    </Select>
  );
}
