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
import { region } from "@/config/region";
import { useLanguage } from "@/hooks/use-language";

function LanguageSelect() {
  const [selectedLanguage, setSelectedLanguage] = useLanguage();
  console.log({ selectedLanguage });

  return (
    <Select
      value={selectedLanguage}
      onValueChange={(language) => {
        setSelectedLanguage(language);
      }}
    >
      <Tooltip>
        <TooltipTrigger asChild>
          <SelectTrigger>
            <SelectValue>
              {selectedLanguage && (
                <div className="flex gap-x-2 items-center">
                  {selectedLanguage.flag && (
                    <figure className="w-4 h-4 relative">
                      <Image
                        fill
                        alt={`${selectedLanguage.name} Flag`}
                        src={selectedLanguage.flag}
                        className="object-contain"
                      />
                    </figure>
                  )}
                  <span>{selectedLanguage.name}</span>
                </div>
              )}
            </SelectValue>
          </SelectTrigger>
        </TooltipTrigger>
        <TooltipContent title="Language" />
      </Tooltip>

      <SelectContent>
        {region.languages.map((language) => (
          <SelectItem key={language.name} value={language} className="px-2">
            <div className="flex gap-2 overflow-hidden items-center">
              {language.flag && (
                <figure className="relative w-4 h-4">
                  <Image
                    fill
                    alt={`${language.name} Flag`}
                    src={language.flag}
                  />
                </figure>
              )}
              <p>{language.name}</p>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

export { LanguageSelect };
