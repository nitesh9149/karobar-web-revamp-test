"use client";
import Image from "next/image";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "../ui/select";
import { useState } from "react";

export function LanguageSelect() {
  const [selectedLanguage, setSelectedLanguage] = useState("nepali");
  return (
    <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
      <SelectTrigger className="bg-secondary">
        <SelectValue placeholder="Language">
          {selectedLanguage && (
            <div className="flex gap-2">
              <figure className="w-4 h-4 relative">
                <Image
                  alt="Nepal Flag"
                  fill
                  src={"/img/flags/flag-nepal.png"}
                />
              </figure>
              Nepali
            </div>
          )}
        </SelectValue>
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
