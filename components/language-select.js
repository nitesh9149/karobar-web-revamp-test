import React, { useState } from "react";
import { Tooltip, TooltipContent, TooltipTrigger } from "./ui/tooltip";
import { IconButton, iconButtonVariants } from "./ui/icon-button";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "./ui/select";
import Image from "next/image";

export default function LanguageSelect() {
  const [selectedLanguage, setSelectedLanguage] = useState("nepali");

  const language = languageOptions.find(
    (language) => language.value === selectedLanguage
  );

  return (
    <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
      <Tooltip>
        <TooltipTrigger asChild>
          <SelectTrigger
            hideIcon
            className={iconButtonVariants({
              class: "bg-transparent",
              intent: "neutralSoft",
            })}
          >
            <SelectValue>
              {language && (
                <figure className="w-4 h-4 relative">
                  <Image
                    fill
                    alt={language.label}
                    src={language.flag}
                    className="object-contain"
                  />
                </figure>
              )}
            </SelectValue>
          </SelectTrigger>
        </TooltipTrigger>
        <TooltipContent title="Language" />
      </Tooltip>

      <SelectContent>
        {languageOptions.map(({ label, value, flag }) => (
          <SelectItem hideIcon key={value} value={value} className="px-2">
            <div className="flex gap-2 overflow-hidden items-center">
              <figure className="relative w-5 h-5">
                <Image fill alt={label} src={flag} />
              </figure>
              <p>{label}</p>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
}

const languageOptions = [
  {
    label: "English",
    value: "english",
    flag: "/img/flags/flag-us.png",
  },

  {
    label: "Nepali",
    value: "nepali",
    flag: "/img/flags/flag-nepal.png",
  },

  {
    label: "Bangla",
    value: "bangla",
    flag: "/img/flags/flag-bangladesh.png",
  },

  {
    label: "Hindi",
    value: "hindi",
    flag: "/img/flags/flag-india.png",
  },
];
