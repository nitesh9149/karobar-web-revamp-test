class Language {
  name: string;
  nativeName: string;
  languageCode: string;
  countryCode: string;
  flag: string;

  constructor({
    name,
    nativeName,
    languageCode,
    countryCode,
    flag,
  }: {
    name: string;
    nativeName: string;
    languageCode: string;
    countryCode: string;
    flag: string;
  }) {
    this.name = name;
    this.nativeName = nativeName;
    this.languageCode = languageCode;
    this.countryCode = countryCode;
    this.flag = flag;
  }
}

const languages = {
  nepali: new Language({
    name: "Nepali",
    nativeName: "नेपाली",
    languageCode: "ne",
    countryCode: "NP",
    flag: "🇳🇵",
  }),

  english: new Language({
    name: "English",
    nativeName: "English",
    languageCode: "en",
    countryCode: "US",
    flag: "🇺🇸",
  }),

  indonesia: new Language({
    name: "Indonesian",
    nativeName: "Indonesian",
    languageCode: "id",
    countryCode: "ID",
    flag: "🇮🇩",
  }),
};

export type { Language };
export { languages };
