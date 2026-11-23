import { Country, countries } from "./countries";
import { Currency, currencies } from "./currencies";
import { Language, languages } from "./languages";
import { TimeFormatEnum } from "./time-format";
import { DateFormatEnum } from "./date-format";
import { CalendarTypeEnum } from "./calendar-type";
import { CurrencyPositionEnum } from "./currency-position";
import { NumberFormatEnum } from "./number-format";

class Region {
  appName: string;
  appDescription: string;
  countries: Country[];
  defaultCountry: Country;
  languages: Language[];
  defaultLanguage: Language;
  currencies: Currency[];
  defaultCurrency: Currency;
  currencyPosition: CurrencyPositionEnum;
  defaultCalendarType: CalendarTypeEnum;
  calendarTypes: CalendarTypeEnum[];
  dateFormat: DateFormatEnum;
  timeFormat: TimeFormatEnum;
  numberFormat: NumberFormatEnum;

  hasPhoneLogin: boolean;
  hasSocialLogin: boolean;
  enableMultiBusiness: boolean;
  enableMultiStaff: boolean;
  enableAccountDeletion: boolean;
  pdfFontName: string;
  enableReferAndEarnOrWin: boolean;
  showLoginContactSupport: boolean;
  enablePartyWiseExpenseAndVat: boolean;

  constructor({
    appName,
    appDescription,
    countries,
    defaultCountry,
    languages,
    defaultLanguage,
    currencies,
    defaultCurrency,
    currencyPosition,
    defaultCalendarType,
    calendarTypes,
    dateFormat,
    timeFormat,
    numberFormat,

    hasPhoneLogin,
    hasSocialLogin,
    enableMultiBusiness,
    enableMultiStaff,
    enableAccountDeletion,
    pdfFontName,
    enableReferAndEarnOrWin,
    showLoginContactSupport,
    enablePartyWiseExpenseAndVat,
  }: {
    appName: string;
    appDescription: string;
    countries: Country[];
    defaultCountry: Country;
    languages: Language[];
    defaultLanguage: Language;
    currencies: Currency[];
    defaultCurrency: Currency;
    currencyPosition: CurrencyPositionEnum;
    defaultCalendarType: CalendarTypeEnum;
    calendarTypes: CalendarTypeEnum[];
    dateFormat: DateFormatEnum;
    timeFormat: TimeFormatEnum;
    numberFormat: NumberFormatEnum;

    hasPhoneLogin: boolean;
    hasSocialLogin: boolean;
    enableMultiBusiness: boolean;
    enableMultiStaff: boolean;
    enableAccountDeletion: boolean;
    pdfFontName: string;
    enableReferAndEarnOrWin: boolean;
    showLoginContactSupport?: boolean;
    enablePartyWiseExpenseAndVat: boolean;
  }) {
    this.appName = appName;
    this.appDescription = appDescription;
    this.countries = countries;
    this.defaultCountry = defaultCountry;
    this.languages = languages;
    this.defaultLanguage = defaultLanguage;
    this.currencies = currencies;
    this.defaultCurrency = defaultCurrency;
    this.currencyPosition = currencyPosition;
    this.defaultCalendarType = defaultCalendarType;
    this.calendarTypes = calendarTypes;
    this.dateFormat = dateFormat;
    this.timeFormat = timeFormat;
    this.numberFormat = numberFormat;
    this.hasPhoneLogin = hasPhoneLogin;
    this.hasSocialLogin = hasSocialLogin;
    this.enableMultiBusiness = enableMultiBusiness;
    this.enableMultiStaff = enableMultiStaff;
    this.enableAccountDeletion = enableAccountDeletion;
    this.pdfFontName = pdfFontName;
    this.enableReferAndEarnOrWin = enableReferAndEarnOrWin;
    this.showLoginContactSupport = showLoginContactSupport ?? false;
    this.enablePartyWiseExpenseAndVat = enablePartyWiseExpenseAndVat;
  }

  get hasMoreThanOneCountry() {
    return this.countries.length > 1;
  }

  get hasMoreThanOneLanguage() {
    return this.languages.length > 1;
  }
}

const REGIONS: Record<string, Region> = {
  nepal: new Region({
    appName: "Karobar",
    appDescription: "Nepali Digital Khata",
    pdfFontName: "notoSans",
    defaultCountry: countries.nepal,
    countries: [countries.nepal],
    languages: [languages.english, languages.nepali],
    defaultLanguage: languages.english,
    currencies: [currencies.npr],
    defaultCurrency: currencies.npr,
    currencyPosition: CurrencyPositionEnum.start,
    defaultCalendarType: CalendarTypeEnum.bs,
    calendarTypes: [CalendarTypeEnum.ad, CalendarTypeEnum.bs],
    dateFormat: DateFormatEnum.yyyymmdd,
    timeFormat: TimeFormatEnum.twelveHour,
    numberFormat: NumberFormatEnum.nepali,
    hasPhoneLogin: true,
    hasSocialLogin: true,
    enableMultiBusiness: true,
    enableMultiStaff: true,
    enableAccountDeletion: true,
    enableReferAndEarnOrWin: true,
    enablePartyWiseExpenseAndVat: true,
  }),

  indonesia: new Region({
    appName: "myBisnis",
    pdfFontName: "inter",
    appDescription: "Pembukuan Digital",
    defaultCountry: countries.indonesia,
    countries: [countries.indonesia],
    defaultLanguage: languages.indonesia,
    languages: [languages.indonesia, languages.english],
    defaultCurrency: currencies.idr,
    currencies: [currencies.idr],
    currencyPosition: CurrencyPositionEnum.start,
    defaultCalendarType: CalendarTypeEnum.ad,
    calendarTypes: [CalendarTypeEnum.ad],
    dateFormat: DateFormatEnum.ddmmyyyy,
    timeFormat: TimeFormatEnum.twentyFourHour,
    numberFormat: NumberFormatEnum.international,
    hasPhoneLogin: true,
    hasSocialLogin: true,
    enableMultiBusiness: true,
    enableMultiStaff: true,
    enableAccountDeletion: true,
    enableReferAndEarnOrWin: false,
    enablePartyWiseExpenseAndVat: false,
  }),

  bangladesh: new Region({
    appName: "Karbar",
    appDescription: "ডিজিটাল খাতা",
    pdfFontName: "hindSiliguri",
    defaultCountry: countries.bangladesh,
    countries: [countries.bangladesh],
    defaultLanguage: languages.english,
    languages: [languages.bangla, languages.english],
    defaultCurrency: currencies.bdt,
    currencies: [currencies.bdt],
    currencyPosition: CurrencyPositionEnum.start,
    defaultCalendarType: CalendarTypeEnum.ad,
    calendarTypes: [CalendarTypeEnum.ad],
    dateFormat: DateFormatEnum.ddmmyyyy,
    timeFormat: TimeFormatEnum.twelveHour,
    numberFormat: NumberFormatEnum.nepali,
    hasPhoneLogin: true,
    hasSocialLogin: true,
    enableMultiBusiness: true,
    enableMultiStaff: true,
    enableAccountDeletion: true,
    enableReferAndEarnOrWin: false,
    enablePartyWiseExpenseAndVat: false,
  }),

  nigeria: new Region({
    appName: "SokoBook",
    appDescription: "Digital Bookkeeping App",
    pdfFontName: "inter",
    defaultCountry: countries.nigeria,
    countries: [countries.nigeria],
    languages: [languages.english],
    defaultLanguage: languages.english,
    currencies: [currencies.ngn, currencies.usd],
    defaultCurrency: currencies.ngn,
    currencyPosition: CurrencyPositionEnum.start,
    defaultCalendarType: CalendarTypeEnum.ad,
    calendarTypes: [CalendarTypeEnum.ad],
    dateFormat: DateFormatEnum.ddmmyyyy,
    timeFormat: TimeFormatEnum.twelveHour,
    numberFormat: NumberFormatEnum.international,
    hasPhoneLogin: true,
    hasSocialLogin: true,
    enableMultiBusiness: true,
    enableMultiStaff: true,
    enableAccountDeletion: true,
    enableReferAndEarnOrWin: false,
    enablePartyWiseExpenseAndVat: false,
  }),

  philippines: new Region({
    appName: "KwentaPro",
    appDescription: "Digital Bookkeeping App",
    pdfFontName: "inter",
    defaultCountry: countries.philippines,
    countries: [countries.philippines],
    languages: [languages.philippines],
    defaultLanguage: languages.philippines,
    currencies: [currencies.php],
    defaultCurrency: currencies.php,
    currencyPosition: CurrencyPositionEnum.start,
    defaultCalendarType: CalendarTypeEnum.ad,
    calendarTypes: [CalendarTypeEnum.ad],
    dateFormat: DateFormatEnum.ddmmyyyy,
    timeFormat: TimeFormatEnum.twelveHour,
    numberFormat: NumberFormatEnum.international,
    hasPhoneLogin: false,
    hasSocialLogin: true,
    enableMultiBusiness: true,
    enableMultiStaff: true,
    enableAccountDeletion: true,
    enableReferAndEarnOrWin: false,
    showLoginContactSupport: true,
    enablePartyWiseExpenseAndVat: false,
  }),
};

const region = REGIONS[process.env.NEXT_PUBLIC_REGION!];

export * from "./countries";
export * from "./currencies";
export * from "./languages";
export * from "./date-format";
export * from "./time-format";
export * from "./calendar-type";
export * from "./currency-position";
export * from "./number-format";
export { region };
