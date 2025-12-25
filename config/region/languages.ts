import { Locale, bn, enUS, id } from "date-fns/locale";

class Language {
  name: string;
  nativeName: string;
  languageCode: string;
  countryCode: string;
  flag: string;
  font: string;
  dateLocale: Locale;

  constructor({
    name,
    flag,
    font,
    nativeName,
    languageCode,
    countryCode,
    dateLocale,
  }: {
    name: string;
    nativeName: string;
    languageCode: string;
    countryCode: string;
    flag: string;
    font?: string;
    dateLocale?: Locale;
  }) {
    this.name = name;
    this.nativeName = nativeName;
    this.languageCode = languageCode;
    this.countryCode = countryCode;
    this.flag = `/img/flags/${flag}`;
    this.font = font ?? "inter";
    this.dateLocale = dateLocale ?? enUS;
  }

  get isEnglish() {
    return this.languageCode === "en";
  }
}

const languages = {
  nepali: new Language({
    name: "Nepali",
    flag: "nepal.webp",
    font: "notoSans",
    languageCode: "ne",
    countryCode: "NP",
    nativeName: "नेपाली",
  }),

  bangla: new Language({
    name: "Bangla",
    nativeName: "বাংলা",
    languageCode: "bn",
    countryCode: "BD",
    flag: "bangladesh.webp",
    font: "notoSansBengali",
    dateLocale: bn,
  }),

  english: new Language({
    name: "English",
    nativeName: "English",
    languageCode: "en",
    countryCode: "US",
    flag: "english.webp",
  }),

  indonesia: new Language({
    name: "Indonesian",
    nativeName: "Indonesian",
    languageCode: "id",
    countryCode: "ID",
    flag: "indonesia.webp",
    dateLocale: id,
  }),

  philippines: new Language({
    name: "English",
    nativeName: "English",
    languageCode: "en",
    countryCode: "PH",
    flag: "english.webp",
  }),
};

export type { Language };
export { languages };
