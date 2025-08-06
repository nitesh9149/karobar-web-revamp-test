import React from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import Image from "next/image";
import { useLanguage } from "@/hooks/use-language";
import { region } from "@/config/region";

function LanguageSelect() {
  const [selectedLanguage, setSelectedLanguage] = useLanguage();

  if (!region.showLanguageSelect()) return null;

  return (
    <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
      <Tooltip>
        <TooltipTrigger asChild>
          <SelectTrigger>
            <SelectValue>
              {selectedLanguage && (
                <div className="flex gap-x-2 items-center">
                  <span>{selectedLanguage.flag}</span>
                  <span>{selectedLanguage.nativeName}</span>
                </div>
              )}
            </SelectValue>
          </SelectTrigger>
        </TooltipTrigger>
        <TooltipContent title="language" />
      </Tooltip>

      <SelectContent>
        {region.languages.map((language) => (
          <SelectItem key={language.name} value={language} className="px-2">
            <div className="flex gap-2 overflow-hidden items-center">
              <p>{language.flag}</p>
              <p>{language.nativeName}</p>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export { LanguageSelect };
