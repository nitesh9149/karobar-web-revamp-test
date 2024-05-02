const languages = {
  nepali: {
    name: "नेपाली",
    flag: "/img/flags/flag-nepal.png",
    languageCode: "ne",
    countryCode: "US",
  },

  english: {
    name: "English",
    flag: "/img/flags/flag-us.png",
    languageCode: "en",
    countryCode: "NP",
  },
  bangla: {
    name: "বাংলা",
    flag: "/img/flags/flag-bangladesh.png",
    languageCode: "bn",
    countryCode: "BD",
  },
};

const countries = {
  nepal: {
    name: "Nepal",
    dialCode: "+977",
    code: "np",
    flag: "/img/flags/flag-nepal.png",
    phoneNumberHintText: "9XXXXXXXXX",
    phoneNumberLength: 10,
    phoneNumberValidationRegex: /^9\d{9}$/,
    hasPhoneLogin: true,
  },

  bangladesh: {
    name: "Bangladesh",
    code: "bd",
    flag: "/img/flags/flag-bangladesh.png",
    dialCode: "+880",
    phoneNumberLength: 11,
    phoneNumberHintText: "0XXXXXXXXXX",
    phoneNumberValidationRegex: /^1[1-9]\d{8}$/,
    hasPhoneLogin: true,
  },
};

const REGIONS = {
  nepal: {
    logo: {
      light: "/region/nepal/karobar-light.png",
      dark: "/region/nepal/karobar-dark.png",
    },
    countries: [countries.nepal, countries.bangladesh],
    defaultCountry: countries.nepal,
    languages: [languages.english, languages.nepali],
    defaultLanguage: languages.english,
  },
};

const REGION = REGIONS[process.env.NEXT_PUBLIC_REGION];

export { REGION };
