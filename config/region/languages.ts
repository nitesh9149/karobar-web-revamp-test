type Language = {
  name: string;
  nativeName: string;
  languageCode: string;
  countryCode: string;
  flag: string;
};

const languages = {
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
} satisfies Record<string, Language>;

export type { Language };
export { languages };
