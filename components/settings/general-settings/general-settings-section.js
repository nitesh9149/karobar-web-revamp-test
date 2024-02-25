"use client";
import {
  CaretRight,
  CheckCircle,
  CheckIcon,
  ChevronDown,
} from "@/components/icons";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardBody,
  CardBodyWrapper,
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
import React, { useEffect, useState } from "react";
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
import { ChangePinSection } from "./pin-dialog";
import { useTheme } from "next-themes";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { IconButton } from "@/components/ui/icon-button";
import { Dialog, DialogContent } from "@/components/ui/dialog";

export const GeneralSettingsSection = () => {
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
  const [isPinDialogOpen, setPinDialogOpen] = useState(false);

  const closePinDialog = () => {
    setPinDialogOpen(false);
  };

  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      <CardWrapper className="flex-col gap-4">
        <CardBody>
          <BodyMd weight="600">Appearance</BodyMd>
          <BodySm>
            To adjust website theme, choose from three preset options
          </BodySm>
        </CardBody>
        <ThemeItems />
      </CardWrapper>
      {/* Language Card */}
      <Card>
        <CardBody>
          <BodyMd weight="600">Language</BodyMd>
          <BodySm id="languages">
            To adjust language, choose from four preset options
          </BodySm>
        </CardBody>
        <Select onValueChange={setLanguage} value={language}>
          <SelectTrigger
            aria-label="Language"
            aria-describedby="languages"
            className="bg-transparent text-default px-3"
            size="3"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="p-0 min-w-60" align="end">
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
        <CardBodyWrapper>
          <CardBody>
            <BodyMd weight="600">Currency</BodyMd>
            <BodySm id="currencyType">
              To adjust currency type, choose from four preset options
            </BodySm>
          </CardBody>
          <Popover
            open={currencyPopoverOpen}
            onOpenChange={setCurrencyPopoverOpen}
          >
            <PopoverTrigger
              aria-label="Currency Type"
              aria-describedby="currencyType"
              asChild
            >
              <Button
                intent="plain"
                role="combobox"
                iconEnd={ChevronDown}
                className="justify-between text-default font-normal text-14 h-11 py-0 px-3 bg-background"
              >
                {currencyType || "Select Currency"}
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
                        aria-hidden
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
        </CardBodyWrapper>
        <CardSeparator />
        <CardBodyWrapper>
          <CardBody>
            <BodySm className="font-medium text-default">
              Currency Position
            </BodySm>
            <BodySm className="sr-only" id="currencyPosition">
              To adjust currency position, choose from two preset options{" "}
            </BodySm>
          </CardBody>
          <SettingsSelect
            aria-label="Currency Position"
            aria-describedby="currencyPosition"
            value={currencyPosition}
            onChange={(value) => setCurrencyPosition(value)}
            options={currencyPositions}
          />
        </CardBodyWrapper>
      </CardWrapper>
      {/* CalendarCard */}
      <CardWrapper>
        <CardBodyWrapper>
          <CardBody>
            <BodyMd weight="600">Calendar</BodyMd>
            <BodySm id="calendarType">
              To adjust calendar type, choose from two preset options
            </BodySm>
          </CardBody>
          <ButtonRadioGroup
            aria-label="Calendar Type"
            aria-describedby="calendarType"
            value={calendarType}
            onValueChange={setCalendarType}
          >
            {calendarTypes.map(({ label, value }) => (
              <ButtonRadioItem
                key={value}
                value={value}
                intent={
                  calendarType === value ? "primaryAccent" : "neutralAccent"
                }
                size="2"
              >
                {label}
              </ButtonRadioItem>
            ))}
          </ButtonRadioGroup>
        </CardBodyWrapper>
        <CardSeparator />
        <CardBodyWrapper>
          <CardBody>
            <BodySm className="font-medium text-default">Date Format</BodySm>
            <BodySm className="sr-only" id="dateFormat">
              To adjust date format, choose from four preset options
            </BodySm>
          </CardBody>
          <SettingsSelect
            aria-label="Date Format"
            aria-describedby="dateFormat"
            value={dateFormat}
            onChange={(value) => setDateFormat(value)}
            options={dateFormatTypes}
          />
        </CardBodyWrapper>
      </CardWrapper>
      {/* DecimalPlacesCard */}
      <Card>
        <CardBody>
          <BodyMd weight="600">Decimal Places</BodyMd>
          <BodySm id="decimalPlaces">
            To adjust decimal places, choose from four preset options
          </BodySm>
        </CardBody>
        <SettingsSelect
          aria-label="Decimal Places"
          aria-describedby="decimalPlaces"
          value={decimalPlaces}
          onChange={(value) => setDecimalPlaces(value)}
          options={decimalPlacesTypes}
        />
      </Card>
      {/* Number Format Card */}
      <Card>
        <CardBody>
          <BodyMd weight="600">Number Format</BodyMd>
          <BodySm id="numberFormat">
            To adjust number format, choose from two preset options
          </BodySm>
        </CardBody>
        <SettingsSelect
          aria-label="Number Format"
          aria-describedby="numberFormat"
          value={numberFormat}
          onChange={(value) => setNumberFormat(value)}
          options={numberFormatTypes}
        />
      </Card>
      {/* Lock Screen Card */}
      <CardWrapper>
        <CardBodyWrapper>
          <CardBody>
            <BodyMd weight="600">Lock Screen</BodyMd>
            <BodySm id="pinDialog">Create new lock screen pin</BodySm>
          </CardBody>
          <Switch
            aria-label="Change Pin Section"
            checked={showPinDialog}
            onCheckedChange={setShowPinDialog}
          />
        </CardBodyWrapper>
        {showPinDialog && (
          <>
            <CardSeparator />
            <CardBodyWrapper>
              <CardBody>
                <Button
                  intent="plain"
                  aria-describedby="pinDialog"
                  className="text-default"
                  onClick={() => setPinDialogOpen(true)}
                >
                  Change Pin
                </Button>
              </CardBody>
              <IconButton
                onClick={() => setPinDialogOpen(true)}
                label="Open Pin Dialog"
                aria-describedby="pinDialog"
                intent="ghost"
                size="3"
              >
                <CaretRight />
              </IconButton>
            </CardBodyWrapper>
          </>
        )}
      </CardWrapper>
      <Dialog open={isPinDialogOpen} onOpenChange={setPinDialogOpen}>
        <DialogContent className="max-w-[400px]">
          <ChangePinSection closeDialog={closePinDialog} />
        </DialogContent>
      </Dialog>
    </div>
  );
};

const ThemeItems = () => {
  const { theme, setTheme } = useTheme();
  const [isMounted, setMounted] = useState(false);

  useEffect(() => {
    setMounted(true);
  }, []);

  if (!isMounted)
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-6">
        {[...Array(3)].map((_, i) => (
          <div key={i} className="flex flex-col gap-3">
            <div className="animate-pulse w-full aspect-square rounded-4 bg-surface-hover" />
            <div className="animate-pulse h-6 w-3/5 bg-surface-hover" />
          </div>
        ))}
      </div>
    );

  return (
    <ButtonRadioGroup
      aria-label="Theme Switcher"
      value={theme}
      onValueChange={setTheme}
      loop={false}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {themes.map(({ label, value, src }) => (
        <ButtonRadioItem
          intent="plain"
          key={value}
          value={value}
          className="w-full flex flex-col items-start gap-3 rounded-4 focus-visible:ring-offset-[6px] p-0 cursor-pointer"
        >
          <figure
            className={cn(
              "w-full aspect-square relative overflow-hidden rounded-4",
              value === theme &&
                "ring-2 ring-offset-2 ring-offset-soft ring-focus"
            )}
          >
            <Image src={src} alt={`preview of ${value} theme`} fill />
            <span
              aria-hidden
              className={cn(
                "absolute bottom-2 left-2 opacity-0",
                value === theme && "opacity-100"
              )}
            >
              <CheckCircle />
            </span>
          </figure>
          <BodyMd weight="500">{label}</BodyMd>
        </ButtonRadioItem>
      ))}
    </ButtonRadioGroup>
  );
};

const SettingsSelect = ({ value, onChange, options = [], ...props }) => {
  return (
    <Select onValueChange={onChange} value={value}>
      <SelectTrigger
        className="bg-transparent text-default px-3"
        size="3"
        {...props}
      >
        <SelectValue>
          {options.find((option) => option.value === value)?.label}
        </SelectValue>
      </SelectTrigger>
      <SelectContent className="p-0 min-w-52" align="end">
        {options?.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <div className="flex items-center justify-between">
              {option.label}
              <span>{option.info}</span>
            </div>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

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
