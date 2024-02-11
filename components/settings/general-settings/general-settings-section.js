"use client";
import { CheckCircle, CheckIcon, ChevronDown } from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardBody,
  CardSeparator,
  CardWrapper,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { cn } from "@/lib/utils";
import Image from "next/image";
import React, { useState } from "react";
import { SelectValue } from "@radix-ui/react-select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandGroup,
  CommandInput,
  CommandItem,
} from "@/components/ui/command";
import { PinDialog } from "./pin-dialog";
import { ButtonGroup } from "@/components/parties/button-group";

const currencyTypes = [
  { label: "Nepalese Rupee (Rs)", value: "Rs", prefix: "रु" },
  { label: "Bangladeshi Taka (BDT)", value: "Bdt", prefix: "৳" },
  { label: "United States Dollar (USD)", value: "Usd", prefix: "$" },
  { label: "European Dollar (EURO)", value: "Euro", prefix: "€" },
];

const dateFormatTypes = [
  { label: "dd/mm/yyyy", value: "dd/mm/yyyy" },
  { label: "mm/dd/yyyy", value: "mm/dd/yyyy" },
  { label: "Mon dd yyyy", value: "Mon dd yyyy" },
  { label: "yyyy/mm/dd", value: "yyyy/mm/dd" },
];

const languages = [
  { label: "English", value: "english", src: "/img/flags/flag-us.png" },
  { label: "Nepali", value: "nepali", src: "/img/flags/flag-nepal.png" },
  { label: "Bangla", value: "bangla", src: "/img/flags/flag-bangladesh.png" },
  { label: "Hindi", value: "hindi", src: "/img/flags/flag-india.png" },
];

const currencyPositions = [
  { label: "Start", value: "start", info: "Rs 100" },
  { label: "End", value: "end", info: "100 Rs" },
];

const decimalPlacesTypes = [
  { label: "0", value: "0", info: "12" },
  { label: "1", value: "1", info: "12.3" },
  { label: "2", value: "2", info: "12.35" },
  { label: "3", value: "3", info: "12.357" },
];

const calendarTypes = [
  { label: "B.S.", value: "bs" },
  { label: "A.D.", value: "ad" },
];

const numberFormatTypes = [
  { label: "10,00,000", value: "10,00,000" },
  { label: "1,000,000", value: "1,000,000" },
];

const themes = [
  { label: "Light Theme", value: "light", src: "/img/light-theme.png" },
  { label: "Classic Theme", value: "classic", src: "/img/classic-theme.png" },
  { label: "Dark Theme", value: "dark", src: "/img/dark-theme.png" },
];

export const GeneralSettingsSection = () => {
  const [selectedTheme, setSelectedTheme] = useState(themes[0].value);
  const [showPinDialog, setShowPinDialog] = useState(false);
  const [language, setLanguage] = useState(languages[0].value);
  const [currencyType, setCurrencyType] = useState(currencyTypes[0].value);
  const [currencyPopoverOpen, setCurrencyPopoverOpen] = useState(false);
  const [currencyPosition, setCurrencyPosition] = useState(
    currencyPositions[0].value
  );
  const [decimalPlaces, setDecimalPlaces] = useState(
    decimalPlacesTypes[0].value
  );
  const [numberFormat, setNumberFormat] = useState(numberFormatTypes[0].value);
  const [dateFormat, setDateFormat] = useState(dateFormatTypes[0].value);
  const [calendarType, setCalendarType] = useState(calendarTypes[0].value);

  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      <CardWrapper className="flex-col gap-4">
        <CardBody>
          <BodyMd weight="600">Appearance</BodyMd>
          <BodySm>To adjust font size, choose from three preset options</BodySm>
        </CardBody>
        <ThemeItems
          value={selectedTheme}
          onChange={(value) => setSelectedTheme(value)}
        />
      </CardWrapper>
      {/* Language Card */}
      <Card>
        <CardBody>
          <BodyMd weight="600">Language</BodyMd>
          <BodySm>
            To adjust font size, choose from three preset options{" "}
          </BodySm>
        </CardBody>
        <Select onValueChange={setLanguage} value={language}>
          <SelectTrigger
            className="bg-transparent text-default focus-visible:ring-0 focus-visible:ring-offset-0"
            size="3"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="p-0 min-w-52" align="end">
            {languages?.map((language) => (
              <SelectItem
                className="justify-between"
                key={language.value}
                value={language.value}
              >
                <div className="flex gap-2 items-center">
                  <figure className="relative size-4 overflow-hidden">
                    <Image
                      src={language.src}
                      alt={`${language.value} language`}
                      fill
                    />
                  </figure>
                  {language.label}
                </div>
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </Card>
      {/* Currency Card */}
      <CardWrapper>
        <div className="flex items-center justify-between">
          <CardBody>
            <BodyMd weight="600">Currency</BodyMd>
            <BodySm>
              To adjust font size, choose from three preset options
            </BodySm>
          </CardBody>
          <Popover
            open={currencyPopoverOpen}
            onOpenChange={setCurrencyPopoverOpen}
          >
            <PopoverTrigger asChild>
              <Button
                intent="plain"
                role="combobox"
                iconEnd={ChevronDown}
                className="justify-between text-default font-normal text-14 h-11 py-0 bg-background"
              >
                {currencyType || "Select Currenty"}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[310px] p-0">
              <Command>
                <CommandInput
                  placeholder="Search Currency"
                  autoComplete="off"
                />
                <CommandEmpty>Currency not found.</CommandEmpty>
                <CommandGroup>
                  {currencyTypes.map(({ label, value, prefix }) => (
                    <CommandItem
                      key={value}
                      value={label}
                      onSelect={() => {
                        setCurrencyType(value);
                        setCurrencyPopoverOpen(false);
                      }}
                    >
                      <span
                        className={cn(
                          "mr-2",
                          value === currencyType ? "opacity-100" : "opacity-0"
                        )}
                      >
                        <CheckIcon />
                      </span>
                      <span className="pr-2 font-bold text-default text-20">
                        {prefix}
                      </span>
                      {label}
                    </CommandItem>
                  ))}
                </CommandGroup>
              </Command>
            </PopoverContent>
          </Popover>
        </div>
        <CardSeparator />
        <div className="flex items-center justify-between">
          <CardBody>
            <BodySm className="font-medium text-default">
              Currency Position
            </BodySm>
          </CardBody>
          <SettingsSelect
            value={currencyPosition}
            onChange={(value) => setCurrencyPosition(value)}
            options={currencyPositions}
          />
        </div>
      </CardWrapper>
      {/* CalendarCard */}
      <CardWrapper>
        <div className="flex items-center justify-between">
          <CardBody>
            <BodyMd weight="600">Calendar</BodyMd>
            <BodySm>
              To adjust font size, choose from three preset options{" "}
            </BodySm>
          </CardBody>
          <ButtonGroup
            selected={calendarType}
            setSelected={(value) => setCalendarType(value)}
            buttons={calendarTypes}
          />
        </div>
        <CardSeparator />
        <div className="flex items-center justify-between">
          <CardBody>
            <BodySm className="font-medium text-default">Date Format</BodySm>
          </CardBody>
          <SettingsSelect
            value={dateFormat}
            onChange={(value) => setDateFormat(value)}
            options={dateFormatTypes}
          />
        </div>
      </CardWrapper>
      {/* DecimalPlacesCard */}
      <Card>
        <CardBody>
          <BodyMd weight="600">Decimal Places</BodyMd>
          <BodySm>To adjust font size, choose from three preset options</BodySm>
        </CardBody>
        <SettingsSelect
          value={decimalPlaces}
          onChange={(value) => setDecimalPlaces(value)}
          options={decimalPlacesTypes}
        />
      </Card>
      {/* Number Format Card */}
      <Card>
        <CardBody>
          <BodyMd weight="600">Number Format</BodyMd>
          <BodySm>To adjust font size, choose from three preset options</BodySm>
        </CardBody>
        <SettingsSelect
          value={numberFormat}
          onChange={(value) => setNumberFormat(value)}
          options={numberFormatTypes}
        />
      </Card>
      {/* Lock Screen Card */}
      <CardWrapper>
        <div className="flex justify-between items-center">
          <CardBody>
            <BodyMd weight="600">Lock Screen</BodyMd>
            <BodySm>
              To adjust font size, choose from three preset options
            </BodySm>
          </CardBody>
          <Switch
            aria-label={`change pin`}
            checked={showPinDialog}
            onCheckedChange={setShowPinDialog}
          />
        </div>
        {showPinDialog && (
          <>
            <CardSeparator />
            <CardBody>
              <PinDialog />
            </CardBody>
          </>
        )}
      </CardWrapper>
    </div>
  );
};

const ThemeItems = ({ value, onChange }) => {
  return (
    <div className="grid grid-cols-3 gap-6">
      {themes.map((theme) => (
        <div
          key={theme.value}
          onClick={() => onChange(theme.value)}
          className="flex flex-col gap-3 cursor-pointer"
        >
          <figure
            className={cn(
              "w-full aspect-square relative overflow-hidden rounded-4 border-2 border-transparent",
              value === theme.value &&
                "border-focus-soft outline-none ring-2 ring-offset-0 ring-focus"
            )}
          >
            <Image src={theme.src} alt={theme.value} fill />
            {value === theme.value && (
              <span aria-hidden className="absolute bottom-[8px] left-[8px]">
                <CheckCircle />
              </span>
            )}
          </figure>
          <BodyMd weight="500">{theme.label}</BodyMd>
        </div>
      ))}
    </div>
  );
};

const SettingsSelect = ({ value, onChange, options = [] }) => {
  return (
    <Select onValueChange={onChange} value={value}>
      <SelectTrigger
        className="bg-transparent text-default focus-visible:ring-0 focus-visible:ring-offset-0"
        size="3"
      >
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="p-0 min-w-52" align="end">
        {options?.map((option) => (
          <SelectItem
            className="justify-between"
            key={option.value}
            value={option.value}
            additionalInfo={option?.info || ""}
            icon={option?.icon}
          >
            {option.label}
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};
