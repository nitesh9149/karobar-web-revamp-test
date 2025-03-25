const timeFormats = {
  twelveHour: "h:mm a",
  twentyFourHour: "H:mm",
} as const;

type ValueOf<TObj> = TObj[keyof TObj];

type TimeFormat = ValueOf<typeof timeFormats>;
type DateFormat = ValueOf<typeof dateFormats>;
type CalendarType = ValueOf<typeof calendarTypes>;

const dateFormats = {
  yyyymmdd: "yyyy MMM dd",
  ddmmyyyy: "dd MMM yyyy",
  yyyymmddHyphen: "yyyy-MM-dd",
  yyyymmddSlash: "yyyy/MM/dd",
  mmddyyyy: "MM/dd/yyyy",
  mmmddyyyy: "MMM dd, yyyy",
} as const;

const calendarTypes = {
  bs: "BS",
  ad: "AD",
} as const;

const currencyPositions = {
  start: "start",
  end: "end",
} as const;

const numberFormats = {
  nepali: "10,00,000",
  international: "1,000,000",
} as const;

type Currency = {
  code: string;
  symbol: string;
  label: string;
};

const currencies: Record<string, Currency> = {
  npr: {
    code: "Rs",
    symbol: "रु",
    label: "Nepalese Ruppee",
  },
  bdt: {
    code: "Tk",
    symbol: "৳",
    label: "Bangladeshi Taka",
  },
};

type Language = {
  name: string;
  nativeName: string;
  languageCode: string;
  countryCode: string;
  flag: string;
};

const languages: Record<string, Language> = {
  nepali: {
    name: "नेपाली",
    nativeName: "नेपाली",
    flag: "/img/flags/nepal.png",
    languageCode: "ne",
    countryCode: "NP",
  },

  english: {
    name: "English",
    nativeName: "English",
    flag: "/img/flags/usa.png",
    languageCode: "en",
    countryCode: "US",
  },

  bangla: {
    name: "বাংলা",
    nativeName: "বাংলা",
    flag: "/img/flags/bangladesh.png",
    languageCode: "bn",
    countryCode: "BD",
  },
};

type Country = {
  name: string;
  code: string;
  flag: string;
  dialCode: string;
  phoneNumberHintText: string;
  phoneNumberLength: number;
  phoneNumberValidationRegex: RegExp;

  // stores translation key rather than raw values
  provinceTerm: string;
  districtTerm: string;
  municipalityTerm: string;

  // need to implement
  panNumberTerm?: string;
  reportPanNumberTerm?: string;
  showHSCode: boolean;
};

export const countries: Record<string, Country> = {
  nepal: {
    name: "Nepal",
    dialCode: "+977",
    code: "np",
    flag: "/img/flags/nepal.png",
    phoneNumberHintText: "9XXXXXXXXX",
    phoneNumberLength: 10,
    phoneNumberValidationRegex: /^9[6-9]\d{8}$/,

    provinceTerm: "province",
    districtTerm: "district",
    municipalityTerm: "municipality",
    showHSCode: false,
  },
};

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
  calendarType: CalendarType;
  timeFormat: TimeFormat;
  dateFormat: DateFormat;
  hasPhoneLogin: boolean;
  hasSocialLogin: boolean;

  enableBusinessLocation: boolean;
  enableMultiBusiness: boolean;
  enableMultiStaff: boolean;
};

const REGIONS: Record<string, Region> = {
  nepal: {
    appName: "Karobar",
    defaultCountry: countries.nepal,
    countries: [countries.nepal],
    defaultCurrency: currencies.npr,
    currencies: [currencies.npr],
    defaultLanguage: languages.english,
    languages: [languages.english, languages.nepali],

    // default preferences
    currencyPosition: currencyPositions.start,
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

export type { Language, Country };

export {
  region,
  timeFormats,
  dateFormats,
  calendarTypes,
  numberFormats,
  currencyPositions,
  currencies,
};
