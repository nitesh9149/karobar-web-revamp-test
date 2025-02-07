const timeFormats = {
  twelveHourFormat: "h:mm a",
  twentyFourHourFormat: "H:mm",
} as const;

type TimeFormat = (typeof timeFormats)[keyof typeof timeFormats];

const dateFormats = {
  yyyymmdd: "yyyy MMM dd",
  ddmmyyyy: "dd MMM yyyy",
  yyyymmddHyphen: "yyyy-MM-dd",
  yyyymmddSlash: "yyyy/MM/dd",
  mmddyyyy: "MM/dd/yyyy",
  mmmddyyyy: "MMM dd, yyyy",
};

const calendarTypes = {
  bs: "BS",
  ad: "AD",
};

const numberFormats = {
  indian: "10,00,000",
  western: "1,000,000",
};

const currencyPositions = {
  start: "Start",
  western: "End",
};

type Currency = {
  code: string;
  symbol: string;
  label: string;
};

const currencies: Record<string, Currency> = {
  npr: {
    code: "Rs",
    symbol: "रु",
    label: "Nepalese Rupee",
  },
  bdt: {
    code: "Tk",
    symbol: "৳",
    label: "Bangladeshi Taka",
  },
};

type Language = {
  name: string;
  flag: string;
  languageCode: string;
  countryCode: string;
};

const languages: Record<string, Language> = {
  nepali: {
    name: "नेपाली",
    flag: "/img/flags/flag-nepal.png",
    languageCode: "ne",
    countryCode: "NP",
  },

  english: {
    name: "English",
    flag: "/img/flags/flag-us.png",
    languageCode: "en",
    countryCode: "US",
  },

  bangla: {
    name: "বাংলা",
    flag: "/img/flags/flag-bangladesh.png",
    languageCode: "bn",
    countryCode: "BD",
  },
};

type Country = {
  name: string;
  dialCode: string;
  code: string;
  flag: string;
  phoneNumberHintText: string;
  phoneNumberLength: number;
  phoneNumberValidationRegex: RegExp;
  hasPhoneLogin: boolean;
};

export const countries: Record<string, Country> = {
  nepal: {
    name: "Nepal",
    dialCode: "+977",
    code: "np",
    flag: "/img/flags/flag-nepal.png",
    phoneNumberHintText: "9XXXXXXXXX",
    phoneNumberLength: 10,
    phoneNumberValidationRegex: /^9[6-9]\d{8}$/,
    hasPhoneLogin: true,
  },

  bangladesh: {
    name: "Bangladesh",
    code: "bd",
    flag: "/img/flags/flag-bangladesh.png",
    dialCode: "+88",
    phoneNumberLength: 11,
    phoneNumberHintText: "0XXXXXXXXXX",
    phoneNumberValidationRegex: /^0\d{10}$/,
    hasPhoneLogin: true,
  },
};

type Region = {
  logo: {
    light: string;
    dark: string;
  };
  defaultCountry: Country;
  countries: Array<Country>;
  defaultCurrency: Currency;
  currencies: Array<Currency>;
  defaultLanguage: Language;
  languages: Array<Language>;

  currencyPosition: string;
  calendarType: string;
  numberFormat: string;
  timeFormat: TimeFormat;
  dateFormat: string;
};

const REGIONS: Record<string, Region> = {
  nepal: {
    logo: {
      light: "/region/nepal/karobar-light.png",
      dark: "/region/nepal/karobar-dark.png",
    },

    defaultCountry: countries.nepal,
    countries: [countries.nepal],
    defaultCurrency: currencies.npr,
    currencies: [currencies.npr],
    defaultLanguage: languages.english,
    languages: [languages.english, languages.nepali],

    // default preferences
    currencyPosition: currencyPositions.start,
    calendarType: calendarTypes.ad,
    numberFormat: numberFormats.indian,
    timeFormat: timeFormats.twelveHourFormat,
    dateFormat: dateFormats.yyyymmdd,
  },
};

const REGION = REGIONS[process.env.NEXT_PUBLIC_REGION];

export {
  REGION,
  timeFormats,
  dateFormats,
  calendarTypes,
  numberFormats,
  currencyPositions,
  currencies,
};
