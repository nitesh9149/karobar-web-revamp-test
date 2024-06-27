const dateFormats = {
  yyyymmdd: "yyyy MMM dd",
  ddmmyyyy: "dd MMM yyyy",
  yyyymmddHyphen: "yyyy-MM-dd",
  yyyymmddSlash: "yyyy/MM/dd",
  mmddyyyy: "MM/dd/yyyy",
  mmmddyyyy: "MMM dd, yyyy",
};

const calendarTypes = {
  bs: "B.S.",
  ad: "A.D.",
};

const numberFormats = {
  indian: "10,00,000",
  western: "1,000,000",
};

const currencyPositions = {
  start: "Start",
  western: "End",
};

const decimalPlaces = {
  0: "12",
  1: "12.3",
  2: "12.35",
  3: "12.357",
};

const currencies = {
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

const languages = {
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

export const countries = {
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

const REGIONS = {
  nepal: {
    logo: {
      light: "/region/nepal/karobar-light.png",
      dark: "/region/nepal/karobar-dark.png",
    },

    defaultCountry: countries.nepal,
    countries: [countries.nepal, countries.bangladesh],
    defaultCurrency: currencies.npr,
    currencies: [currencies.npr, currencies.bdt],
    defaultLanguage: languages.english,
    languages: [languages.english, languages.nepali, languages.bangla],

    // default preferences
    currencyPosition: currencyPositions.start,
    calendarType: calendarTypes.ad,
    numberFormat: numberFormats.indian,
    decimalPlace: decimalPlaces[0],
    dateFormat: dateFormats.yyyymmdd,
  },
};

const REGION = REGIONS[process.env.NEXT_PUBLIC_REGION];

export {
  REGION,
  dateFormats,
  calendarTypes,
  numberFormats,
  currencyPositions,
  decimalPlaces,
};
