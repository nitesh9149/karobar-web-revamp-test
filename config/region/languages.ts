class Language {
  name: string;
  nativeName: string;
  languageCode: string;
  countryCode: string;
  flag: string;
  font: string;

  constructor({
    name,
    nativeName,
    languageCode,
    countryCode,
    flag,
    font,
  }: {
    name: string;
    nativeName: string;
    languageCode: string;
    countryCode: string;
    flag: string;
    font?: string;
  }) {
    this.name = name;
    this.nativeName = nativeName;
    this.languageCode = languageCode;
    this.countryCode = countryCode;
    this.flag = flag;
    this.font = font ?? "inter";
  }
}

const languages = {
  nepali: new Language({
    name: "Nepali",
    flag: "🇳🇵",
    font: "notoSans",
    languageCode: "ne",
    countryCode: "NP",
    nativeName: "नेपाली",
  }),

  bangla: {
    name: "Bangla",
    nativeName: "বাংলা",
    languageCode: "bn",
    countryCode: "BD",
    flag: "🇧🇩",
    font: "notoSansBengali",
  },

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
