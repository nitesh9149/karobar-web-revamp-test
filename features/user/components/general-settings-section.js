import { CaretRight, CheckCircle, ChevronDown } from "@/components/icons";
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
  SelectItemText,
  SelectItemWithItemText,
  SelectJustifyBetween,
  SelectTrigger,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { BodyMd, BodySm } from "@/components/ui/typography";
import { cn, debounce } from "@/utils";
import Image from "next/image";
import React, { Fragment, useEffect, useState } from "react";
import { SelectValue } from "@radix-ui/react-select";
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from "@/components/ui/popover";
import {
  Command,
  CommandEmpty,
  CommandInput,
  CommandItem,
  CommandItemIndicator,
  CommandList,
} from "@/components/ui/command";
import { useTheme } from "next-themes";
import {
  ButtonRadioGroup,
  ButtonRadioItem,
} from "@/components/ui/button-radio-group";
import { IconButton } from "@/components/ui/icon-button";
import { Dialog, DialogTrigger } from "@/components/ui/dialog";
import {
  ChangePinForm,
  CreatePinForm,
  DisablePinForm,
  PinDialogContent,
} from "./pin-dialog";
import {
  region,
  CurrencyPositionEnum,
  DateFormatEnum,
  TimeFormatEnum,
  NumberFormatEnum,
} from "@/config/region";
import { useUserStore } from "@/stores/user";
import { useShallow } from "zustand/react/shallow";
import mixpanel from "@/lib/mixpanel";
import { useUpdateUser } from "../queries-mutations";
import { format } from "date-fns";
import { useDateFormatter } from "@/hooks/use-date-formatter";
import { useLanguage } from "@/hooks/use-language";
import { useTranslation } from "@/lib/next-i18next";
import { useCurrencyPositionFormatter } from "@/hooks/use-currency-position-formatter";
import { useNumberFormatter } from "@/hooks/use-number-formatter";
import { useUserCountry } from "@/hooks/use-user-country";
import RegionImage from "@/components/region-image";

const debouncedHandler = debounce((fn) => fn(), 300);

const GeneralSettingsSection = () => {
  const { t } = useTranslation();
  const timeFormatOptions = useTimeFormatOptions();
  const dateFormatterOptions = useDateFormatOptions();
  const numberFormatOptions = useNumberFormatOptions();
  const currencyPositionOptions = useCurrencyPositionOptions();
  const [currencyPopoverOpen, setCurrencyPopoverOpen] = useState(false);

  const { user, preferences, updateUserPreferences, updateUserInfo } =
    useUserStore(
      useShallow((state) => ({
        user: state.user,
        preferences: state.preferences,
        updateUserInfo: state.updateUserInfo,
        updateUserPreferences: state.updateUserPreferences,
      })),
    );

  const [selectedLanguage, setSelectedLanguage] = useLanguage();
  const { mutate: updateUserMutate } = useUpdateUser();

  const {
    timeFormat,
    dateFormat,
    currency,
    calendarType,
    numberFormat,
    currencyPosition,
  } = preferences;

  console.log("User Preferences:", preferences);

  const privacyMode = Boolean(user?.meta?.userSettings?.privacyMode);

  return (
    <div className="space-y-4 w-full lg:max-w-[620px]">
      <CardWrapper className="flex-col gap-4">
        <CardBody>
          <BodyMd className="font-semibold">{t("appearance")}</BodyMd>
          <BodySm>{t("adjustWebsiteThemeFromOptions")}</BodySm>
        </CardBody>
        <ThemeItems />
      </CardWrapper>

      {/* Language Card */}
      <Card>
        <CardBody>
          <BodyMd className="font-semibold">{t("language")}</BodyMd>
          <BodySm id="languages">{t("adjustLanguageFromOptions")}</BodySm>
        </CardBody>

        <Select value={selectedLanguage} onValueChange={setSelectedLanguage}>
          <SelectTrigger
            intent="ghost"
            aria-label="Language"
            aria-describedby="languages"
          >
            <SelectValue />
          </SelectTrigger>
          <SelectContent className="min-w-60" align="end">
            {region.languages.map((language) => (
              <SelectItemWithItemText
                className="justify-between"
                key={language.languageCode}
                value={language}
              >
                <div className="flex gap-2 items-center">
                  <figure className="relative w-4 h-3 overflow-hidden">
                    <Image src={language.flag} alt={`${language.name}`} fill />
                  </figure>
                  <span>{language.nativeName}</span>
                </div>
              </SelectItemWithItemText>
            ))}
          </SelectContent>
        </Select>
      </Card>

      {/* Currency Card */}
      <CardWrapper>
        <CardBodyWrapper>
          <CardBody>
            <BodyMd className="font-semibold">{t("currency")}</BodyMd>
            <BodySm id="currencyType">
              {t("adjustCurrencyTypeFromOptions")}
            </BodySm>
          </CardBody>
          <Popover
            open={currencyPopoverOpen}
            onOpenChange={setCurrencyPopoverOpen}
          >
            <PopoverTrigger
              asChild
              aria-label="Currency Type"
              aria-describedby="currencyType"
            >
              <Button
                intent="outline"
                size="2"
                role="combobox"
                iconEnd={ChevronDown}
                className="justify-between border-none text-default font-normal text-14 h-11 px-3 bg-background"
              >
                {t(currency?.translation || "npr") ?? t("selectCurrency")}
              </Button>
            </PopoverTrigger>
            <PopoverContent align="end" className="w-[310px] p-0">
              <Command>
                <CommandInput autoComplete="off" placeholder="searchCurrency" />
                <CommandEmpty>{t("currencyNotFound")}</CommandEmpty>
                <CommandList>
                  {region.currencies.map((curr) => (
                    <CommandItem
                      key={curr.code}
                      value={curr}
                      onSelect={() => {
                        setCurrencyPopoverOpen(false);
                        mixpanel.trackAppSettings({ currency: curr.code });
                        updateUserPreferences({ currency: curr });
                      }}
                    >
                      <CommandItemIndicator
                        isSelected={curr.code === currency.code}
                      />
                      <span className="pr-2 font-bold text-default text-20">
                        {curr.symbol}
                      </span>
                      {curr.label}
                    </CommandItem>
                  ))}
                </CommandList>
              </Command>
            </PopoverContent>
          </Popover>
        </CardBodyWrapper>
        <CardSeparator />
        <CardBodyWrapper>
          <CardBody>
            <BodySm className="font-medium text-default">
              {t("currencyPosition")}
            </BodySm>
            <BodySm className="sr-only" id="currencyPosition">
              To adjust currency position, choose from two preset options
            </BodySm>
          </CardBody>
          <SettingsSelect
            aria-label="Currency Position"
            aria-describedby="currencyPosition"
            value={currencyPosition.toLowerCase()}
            onChange={(selectedCurrencyPosition) => {
              mixpanel.trackAppSettings({
                currencyPosition: selectedCurrencyPosition,
              });
              updateUserPreferences({
                currencyPosition: selectedCurrencyPosition,
              });
            }}
            options={currencyPositionOptions}
          />
        </CardBodyWrapper>
      </CardWrapper>
      {/* CalendarCard */}
      <CardWrapper>
        <CardBodyWrapper>
          <CardBody>
            <BodyMd className="font-semibold">{t("calendar")}</BodyMd>
            <BodySm id="calendarType">
              {t("adjustCalendarTypeFromOptions")}
            </BodySm>
          </CardBody>

          <ButtonRadioGroup
            aria-label="Calendar Type"
            aria-describedby="calendarType"
            value={calendarType}
            onValueChange={(selectedCalendarType) => {
              mixpanel.trackAppSettings({ calendar: selectedCalendarType });
              updateUserPreferences({ calendarType: selectedCalendarType });
            }}
          >
            {Object.keys(region.calendarTypes).map((key) => (
              <ButtonRadioItem
                size="2"
                key={key}
                value={region.calendarTypes[key]}
                intent={
                  calendarType === region.calendarTypes[key]
                    ? "primaryAccent"
                    : "neutralAccent"
                }
              >
                {region.calendarTypes[key]}
              </ButtonRadioItem>
            ))}
          </ButtonRadioGroup>
        </CardBodyWrapper>
        <CardSeparator />

        <CardBodyWrapper>
          <CardBody>
            <BodySm className="font-medium text-default">
              {t("dateFormat")}
            </BodySm>
            <BodySm className="sr-only" id="dateFormat">
              To adjust date format, choose from four preset options
            </BodySm>
          </CardBody>
          <div>
            <SettingsSelect
              aria-label="Date Format"
              aria-describedby="dateFormat"
              value={dateFormat}
              onChange={(value) => {
                mixpanel.trackAppSettings({ dateFormat: value });
                updateUserPreferences({ dateFormat: value });
              }}
              options={dateFormatterOptions}
            />
          </div>
        </CardBodyWrapper>

        <CardBodyWrapper>
          <CardBody>
            <BodySm className="font-medium text-default">
              {t("timeFormat")}
            </BodySm>
          </CardBody>

          <div>
            <SettingsSelect
              value={timeFormat}
              options={timeFormatOptions}
              onChange={(value) => {
                mixpanel.trackAppSettings({ timeFormat: value });
                updateUserPreferences({ timeFormat: value });
              }}
            />
          </div>
        </CardBodyWrapper>
      </CardWrapper>

      {/* Number Format Card */}
      <Card>
        <CardBody>
          <BodyMd className="font-semibold">{t("numberFormat")}</BodyMd>
          <BodySm id="numberFormat">
            {t("adjustNumberFormatFromOptions")}
          </BodySm>
        </CardBody>
        <SettingsSelect
          aria-label="Number Format"
          aria-describedby="numberFormat"
          value={numberFormat}
          options={numberFormatOptions}
          onChange={(selectedNumberFormat) => {
            mixpanel.trackAppSettings({ numberFormat: selectedNumberFormat });
            updateUserPreferences({ numberFormat: selectedNumberFormat });
          }}
        />
      </Card>
      <CardWrapper>
        <CardBodyWrapper>
          <CardBody>
            <BodyMd className="font-semibold">{t("privacyMode")}</BodyMd>
            <BodySm>{t("privacyModeDesc")}</BodySm>
          </CardBody>
          <Switch
            checked={privacyMode}
            onCheckedChange={(checked) => {
              debouncedHandler(() => {
                updateUserMutate({ privacy_mode: checked });
              });

              if (checked == false) {
                updateUserPreferences({
                  privacyMode: false,
                });
              }

              updateUserInfo({
                ...user,
                meta: {
                  ...user.meta,
                  userSettings: {
                    ...user.meta.userSettings,
                    privacyMode: checked,
                  },
                },
              });
            }}
          />
        </CardBodyWrapper>
      </CardWrapper>
      <AppLockSection />
    </div>
  );
};

function AppLockSection() {
  const { t } = useTranslation();
  const user = useUserStore((state) => state.user);
  const isAppLockEnabled = !!user.meta.userSettings.appLockEnabled;
  const [createPinDialog, setCreatePinDialog] = useState(false);
  const [changePinDialog, setChangePinDialog] = useState(false);
  const [disablePinDialog, setDisablePinDialog] = useState(false);

  return (
    <Fragment>
      <CardWrapper>
        <CardBodyWrapper>
          <CardBody>
            <BodyMd className="font-semibold">{t("appLock")}</BodyMd>
            <BodySm>{t("secureBusinessWithLockScreen")}</BodySm>
          </CardBody>
          <Switch
            checked={isAppLockEnabled}
            onCheckedChange={(value) => {
              if (value) {
                setCreatePinDialog(true);
              } else {
                setDisablePinDialog(true);
              }
            }}
          />
        </CardBodyWrapper>

        {isAppLockEnabled && (
          <Fragment>
            <CardSeparator />
            <CardBodyWrapper>
              <Dialog open={changePinDialog} onOpenChange={setChangePinDialog}>
                <CardBody>
                  <DialogTrigger asChild>
                    <Button
                      intent="plain"
                      aria-describedby="pinDialog"
                      className="px-0 text-default"
                    >
                      {t("changePin")}
                    </Button>
                  </DialogTrigger>
                </CardBody>

                <DialogTrigger asChild>
                  <IconButton
                    size="3"
                    intent="ghost"
                    label="Open Pin Dialog"
                    aria-describedby="pinDialog"
                  >
                    <CaretRight />
                  </IconButton>
                </DialogTrigger>

                <PinDialogContent>
                  <ChangePinForm
                    afterSuccess={() => {
                      setChangePinDialog(false);
                    }}
                  />
                </PinDialogContent>
              </Dialog>
            </CardBodyWrapper>
          </Fragment>
        )}
      </CardWrapper>

      <Dialog open={disablePinDialog} onOpenChange={setDisablePinDialog}>
        <PinDialogContent>
          <DisablePinForm
            afterSuccess={() => {
              setDisablePinDialog(false);
            }}
          />
        </PinDialogContent>
      </Dialog>

      <Dialog open={createPinDialog} onOpenChange={setCreatePinDialog}>
        <PinDialogContent>
          <CreatePinForm
            afterSuccess={() => {
              setCreatePinDialog(false);
            }}
          />
        </PinDialogContent>
      </Dialog>
    </Fragment>
  );
}

const ThemeItems = () => {
  const { t } = useTranslation();
  const country = useUserCountry();
  const { theme, setTheme } = useTheme();
  const [isMounted, setMounted] = useState(false);

  const isCountryNepal = country.code === "np";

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
      onValueChange={(theme) => {
        setTheme(theme);
        mixpanel.trackAppSettings({ appearance: theme });
      }}
      loop={false}
      className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6"
    >
      {themes.map(({ label, value, src }) => (
        <ButtonRadioItem
          intent="plain"
          key={value}
          value={value}
          className="w-full hover:bg-transparent flex flex-col items-start gap-3 rounded-4 focus-visible:ring-offset-[6px] p-0 cursor-pointer"
        >
          <figure
            className={cn(
              "w-full aspect-square relative overflow-hidden rounded-4",
              value === theme &&
                "ring-2 ring-offset-2 ring-offset-soft ring-focus",
            )}
          >
            <RegionImage
              fill
              absolute={!isCountryNepal}
              alt={`Preview of ${value} theme`}
              src={isCountryNepal ? src : `/img/${src}`}
            />
            <span
              aria-hidden
              className={cn(
                "absolute bottom-2 left-2 opacity-0",
                value === theme && "opacity-100",
              )}
            >
              <CheckCircle />
            </span>
          </figure>

          <BodyMd className="font-medium">{t(label)}</BodyMd>
        </ButtonRadioItem>
      ))}
    </ButtonRadioGroup>
  );
};

const SettingsSelect = ({ value, onChange, options = [], ...props }) => {
  return (
    <Select onValueChange={onChange} value={value}>
      <SelectTrigger intent="ghost" {...props}>
        <SelectValue />
      </SelectTrigger>
      <SelectContent className="min-w-52" align="end">
        {options?.map((option) => (
          <SelectItem key={option.value} value={option.value}>
            <SelectJustifyBetween>
              <SelectItemText>{option.label}</SelectItemText>
              {option.info && <span>{option.info}</span>}
            </SelectJustifyBetween>
          </SelectItem>
        ))}
      </SelectContent>
    </Select>
  );
};

const themes = [
  { label: "lightTheme", value: "light", src: "light-theme.png" },
  { label: "classicTheme", value: "classic", src: "classic-theme.png" },
  { label: "darkTheme", value: "dark", src: "dark-theme.png" },
];

function useCurrencyPositionOptions() {
  const { t } = useTranslation();
  const currencyPositionFormatter = useCurrencyPositionFormatter();
  return Object.values(CurrencyPositionEnum).map((value) => {
    return {
      value,
      label: t(value),
      info: currencyPositionFormatter(100, {
        currencyPosition: value,
      }),
    };
  });
}

function useNumberFormatOptions() {
  const numberFormatter = useNumberFormatter();
  return Object.values(NumberFormatEnum).map((numberFormat) => ({
    label: numberFormatter(1000000, { numberFormat }),
    value: numberFormat,
  }));
}

function useDateFormatOptions() {
  const dateFormatter = useDateFormatter();
  return Object.values(DateFormatEnum).map((value) => ({
    value,
    label: dateFormatter(new Date(), { formatStr: value }),
  }));
}

function useTimeFormatOptions() {
  return Object.values(TimeFormatEnum).map((formatStr) => ({
    value: formatStr,
    label: format(new Date(), formatStr),
  }));
}

export { GeneralSettingsSection };
