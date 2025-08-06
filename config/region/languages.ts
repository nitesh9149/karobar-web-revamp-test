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
    flag: "/img/flags/nepal.png",
    languageCode: "ne",
    countryCode: "NP",
  }),

  english: new Language({
    name: "English",
    nativeName: "English",
    flag: "/img/flags/usa.png",
    languageCode: "en",
    countryCode: "US",
  }),

  indonesia: new Language({
    name: "Indonesian",
    nativeName: "Indonesian",
    languageCode: "id",
    countryCode: "ID",
    flag: "/img/flags/indonesia.png",
  }),
};

export type { Language };
export { languages };
