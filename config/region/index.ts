import { CalendarType, calendarTypes } from "./calendar-types";
import { countries, Country } from "./countries";
import { currencies, Currency } from "./currencies";
import { DateFormat, dateFormats } from "./date-formats";
import { Language, languages } from "./languages";
import { TimeFormat, timeFormats } from "./time-formats";

const currencyPositions = {
  start: "start",
  end: "end",
} as const;

const numberFormats = {
  nepali: "10,00,000",
  international: "1,000,000",
} as const;

type Region = {
  appName: string;
  defaultCountry: Country;
  countries: Array<Country>;
  defaultCurrency: Currency;
  currencies: Array<Currency>;
  defaultLanguage: Language;
  languages: Array<Language>;

  currencyPosition: string;
  numberFormat: string;
  calendarTypes: Array<CalendarType>;
  calendarType: CalendarType;
  timeFormat: TimeFormat;
  dateFormat: DateFormat;
  hasPhoneLogin: boolean;
  hasSocialLogin: boolean;

  enableBusinessLocation: boolean;
  enableMultiBusiness: boolean;
  enableMultiStaff: boolean;
};

type SupportedRegion = "nepal";

const REGIONS: Record<SupportedRegion, Region> = {
  nepal: {
    appName: "Karobar",
    defaultCountry: countries.nepal,
    countries: [countries.nepal],
    defaultCurrency: currencies.npr,
    currencies: [currencies.npr],

    defaultLanguage: languages.english,
    languages: [languages.english, languages.nepali],

    // taxTypes: [TaxTypeEnum.vat0, TaxTypeEnum.vat13],
    // panNumberLength: 9,

    // default preferences
    currencyPosition: currencyPositions.start,
    calendarTypes: [calendarTypes.ad, calendarTypes.bs],
    calendarType: calendarTypes.ad,
    numberFormat: numberFormats.nepali,
    timeFormat: timeFormats.twelveHour,
    dateFormat: dateFormats.yyyymmdd,

    hasPhoneLogin: true,
    hasSocialLogin: false,

    enableMultiStaff: true,
    enableMultiBusiness: true,
    enableBusinessLocation: true,
  },
};

const region: Region = REGIONS[process.env.NEXT_PUBLIC_REGION!];

export * from "./countries";
export * from "./currencies";
export * from "./languages";
export * from "./date-formats";
export * from "./time-formats";
export * from "./calendar-types";
export { region, numberFormats, currencyPositions };
